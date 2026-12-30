"""Download the official VOICEVOX Nemo 0.18 models and Linux x64 runtime."""
from pathlib import Path
from importlib.util import find_spec
import argparse
import hashlib
import shutil
import tarfile
from urllib.request import urlopen

VERSION='1.17.3'
LIB='libvoicevox_onnxruntime.so.'+VERSION
ASSETS=[
    ('https://github.com/VOICEVOX/voicevox_vvm/releases/download/0.18.0/n0.vvm',
     'f9793559a0ecad1622c15e68674860d7d00ce2736cf02b3f46b083e989c74ec7'),
    (f'https://github.com/VOICEVOX/onnxruntime-builder/releases/download/voicevox_onnxruntime-{VERSION}/voicevox_onnxruntime-linux-x64-{VERSION}.tgz',
     '72b5287fdd48dc833a9929f6e9e3826e793b54ce1202181be93f63823a222f58')
]

def install(folder):
    print('VOICEVOX Nemo · https://voicevox.hiroshiba.jp/nemo/term/')
    folder.mkdir(exist_ok=True,parents=True)
    for url,checksum in ASSETS:
        dest=folder/url.split('/')[-1]
        if not dest.is_file() or hashlib.sha256(dest.read_bytes()).hexdigest()!=checksum:
            print('Downloading',dest.name,flush=True)
            with urlopen(url,timeout=150) as stream:
                data=stream.read()
            if hashlib.sha256(data).hexdigest()!=checksum:raise ValueError(dest.name)
            dest.write_bytes(data)
        if dest.suffix=='.tgz':
            with tarfile.open(dest) as archive:
                item=next(m for m in archive.getmembers() if m.isfile() and Path(m.name).name==LIB)
                with archive.extractfile(item) as data:(folder/LIB).write_bytes(data.read())
    source=Path(find_spec('pyopenjtalk').origin).parent/'dictionary'
    target=folder/'dictionary'
    if target.resolve()!=source.resolve():
        shutil.copytree(source,target,dirs_exist_ok=True)
    print('Installed',folder)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('folder',type=Path)
    install(parser.parse_args().folder)
