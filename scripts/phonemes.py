"""Build an allowlist of Japanese readings. No free-form synthesis endpoint."""
import json,hashlib,sys,re,subprocess
from pathlib import Path
from misaki.ja import JAG2P
assets=Path(sys.argv[1])
g=JAG2P()
vocab=json.loads((assets/'config.json').read_text())['vocab']
keys=json.loads(subprocess.check_output(['node','-e',"""
global.window=global;require('./app/data');require('./app/segments')
console.log(JSON.stringify([...new Set([...FI_DATA.pack.words.map(w=>w.reading),...Object.keys(JA_SEGMENTS),...Object.values(JA_SEGMENTS).flatMap(row=>row.flatMap(w=>[w[1],w[5]]))].filter(Boolean))]))"""]))
def normalize(t):
 for k,v in [('お母さん','おかあさん'),('お父さん','おとうさん'),('お兄さん','おにいさん'),('お姉さん','おねえさん'),('何を','なにを'),('何が','なにが'),('何時まで','なんじまで'),('私','わたし'),('米を食べ','こめを食べ'),('米を常食','こめを常食'),('米の値段','こめの値段'),('いつも家で','いつもいえで'),('一人で行った','一人でいった')]:
  t=t.replace(k,v)
 return {'かう':'カウ','は':'ハ','へ':'ヘ','を':'オ','いう':'イウ','いえ':'イエ','あう':'アウ','おもう':'オモウ','あるく':'アルク'}.get(t,t)
def convert(text):
 ps=g(normalize(text))[0]
 if re.fullmatch('[a-zA-Z ]+',ps) and text.isascii():return []
 return [vocab[c] for c in ps if c in vocab]
if __name__=='__main__':
 mapping={};ids={}
 for t in keys:
  try: seq=convert(t)
  except (ValueError,IndexError,AssertionError):continue
  if not 0<len(seq)<500:continue
  code=hashlib.sha256(t.encode()).hexdigest()[:16]
  ids[code]=seq;mapping[t]=code
 Path('data/phonemes.json').write_text(json.dumps(ids,separators=(',',':')))
 Path('app/voice-index.js').write_text('window.JA_VOICE_IDS='+json.dumps(mapping,ensure_ascii=False,separators=(',',':'))+';\n')
 print(len(ids),'of',len(keys))
