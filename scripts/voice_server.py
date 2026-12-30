"""Serve the static site with optional VOICEVOX Nemo or Kokoro speech for known course items."""
from __future__ import annotations
import argparse
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
import sys
from threading import Lock
from urllib.request import urlopen
from urllib.parse import unquote, urlsplit

ROOT=Path(__file__).resolve().parents[1]
MODEL='https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/'
FILES={'onnx/model_quantized.onnx':'fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478',
       'voices/jf_alpha.bin':'56b479360aad9f367aeb8cef908f9201cf48b4555e488c5f4590c9dfcd978bb6'}

def install(folder):
    folder.mkdir(parents=True,exist_ok=True)
    for name,checksum in FILES.items():
        path=folder/Path(name).name
        if path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest()==checksum:
            continue
        print('Downloading',name,flush=True)
        with urlopen(MODEL+name,timeout=120) as response:
            data=response.read()
        if hashlib.sha256(data).hexdigest()!=checksum:
            raise ValueError('Model checksum failed')
        path.write_bytes(data)

class Voice:
    def __init__(self,folder):
        import numpy as np
        import onnxruntime as ort
        install(folder)
        self.lock=Lock()
        self.clips=folder/'cache-accent2'
        self.clips.mkdir(exist_ok=True)
        self.tokens=json.loads((ROOT/'data/phonemes.json').read_text())
        self.style=np.fromfile(folder/'jf_alpha.bin','float32').reshape(-1,256)
        opt=ort.SessionOptions()
        opt.intra_op_num_threads=2
        opt.inter_op_num_threads=1
        from prosody import accent_model
        self.session=ort.InferenceSession(accent_model(folder/'model_quantized.onnx'),opt,providers=['CPUExecutionProvider'])

    def render(self,code):
        import numpy as np
        import lameenc
        ids,pitch=self.tokens[code]
        filename=self.clips/(code+'.mp3')
        with self.lock:
            if filename.exists():
                return filename.read_bytes()
            x={'input_ids':np.array([[0,*ids,0]],dtype='int64'),
               'style':self.style[len(ids):len(ids)+1],
               'mora_hz':np.array([pitch],dtype='float32'),
               'speed':np.array([1.05],dtype='float32')}
            y=self.session.run(None,x)[0].flatten()
            peak=np.max(abs(y))
            if not np.isfinite(peak) or peak<.01:
                raise ValueError('No usable audio')
            enc=lameenc.Encoder()
            enc.set_bit_rate(40)
            enc.set_in_sample_rate(24000)
            enc.set_channels(1)
            enc.set_quality(5)
            data=enc.encode((np.clip(y/peak*.88,-1,1)*32767).astype('int16').tobytes())+enc.flush()
            temp=filename.with_suffix('.tmp')
            temp.write_bytes(data)
            temp.replace(filename)
            return data

class NemoVoice:
    def __init__(self,folder):
        from nemo import Engine
        self.engine=Engine(folder)
        self.tokens=json.loads((ROOT/'data/nemo.json').read_text())
        self.lock=Lock()

    def render(self,code):
        with self.lock:
            return self.engine.render(self.tokens[code])

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)

    def list_directory(self,path):
        self.send_error(404)

    def send_head(self):
        path=unquote(urlsplit(self.path).path)
        file=Path(self.translate_path(self.path)).resolve()
        if not file.is_relative_to(ROOT) or any(x.startswith('.') for x in file.relative_to(ROOT).parts):
            return self.send_error(404)
        clip=re.fullmatch(r'/voice/([a-f0-9]{16})\.mp3',path)
        if clip:
            if clip[1] not in voice.tokens:
                return self.send_error(404)
            try:
                data=voice.render(clip[1])
            except Exception:
                return self.send_error(503)
            mime='audio/mpeg'
        elif path in ['/','/index.html']:
            engine=b'nemo' if isinstance(voice,NemoVoice) else b'kokoro'
            data=(ROOT/'index.html').read_bytes().replace(b'<html ',b'<html data-'+engine+b'="1" ',1)
            mime='text/html;charset=utf-8'
        else:
            return super().send_head()
        from io import BytesIO
        self.send_response(200)
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','private,max-age=604800' if clip else 'no-cache')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        return BytesIO(data)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--bind',default='127.0.0.1')
    parser.add_argument('--port',default=3000,type=int)
    parser.add_argument('--model-dir',default=Path.home()/'.cache/japanese-island',type=Path)
    parser.add_argument('--nemo-dir',type=Path,help='VOICEVOX Nemo models installed by setup_nemo.py')
    args=parser.parse_args()
    voice=NemoVoice(args.nemo_dir) if args.nemo_dir else Voice(args.model_dir)
    print(f'Japanese Island at http://{args.bind}:{args.port}',flush=True)
    ThreadingHTTPServer((args.bind,args.port),Handler).serve_forever()
