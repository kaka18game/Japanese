"""Build Japanese phones and Tokyo pitch-accent targets for the course."""
import json,hashlib,sys,re,subprocess
from pathlib import Path
from misaki.ja import JAG2P
import pyopenjtalk
assets=Path(sys.argv[1])
g=JAG2P()
vocab=json.loads((assets/'config.json').read_text())['vocab']
keys=json.loads(subprocess.check_output(['node','-e',"""
global.window=global;require('./app/data');require('./app/segments')
const words=FI_DATA.pack.words
const all=[...words.flatMap(w=>[w.reading,w.lemma+'|'+w.reading]),...Object.keys(JA_SEGMENTS),
...Object.values(JA_SEGMENTS).flatMap(row=>row.flatMap(w=>w[1]?[w[1],w[5],w[0]+'|'+w[1],w[2]+'|'+w[5]]:[]))]
console.log(JSON.stringify([...new Set(all.filter(Boolean))]))"""]))
# Dictionary accent numbers are one-based downsteps. Zero is unaccented.
accents={'飴':0,'雨':1,'橋':2,'箸':1,'端':0,'紙':2,'髪':2,'神':1,'水':0,'牛乳':0,
         '毎朝':1,'今日':1,'飲む':1,'買う':0,'帰る':1,'東京':0,'京都':1,'日本語':0}
def hira(k):
 return ''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in k.replace('’',''))
def moras(s):
 return re.findall('[きぎしじちぢにひびぴみりふてでうつとどすずゔくぐいぇ][ゃゅょぁぃぅぇぉゎ]|.',s)
def ipa(m):
 return ''.join(g.cutlet._get_single_mapping(m[i-1] if i else None,c,m[i+1] if i+1<len(m) else None) for i,c in enumerate(m))
def convert(key):
 text,_,reading=key.partition('|')
 if not reading and re.fullmatch('[ぁ-ゖァ-ヶー]+',text):reading=text
 spoken=text.replace('中央口','ちゅうおうぐち').replace('10分','じゅっぷん').replace('錦市場','にしきいちば').replace('何を','なにを').replace('何時まで','なんじまで').replace('私たち','わたしたち')
 # Story names and counters with alternate dictionary readings.
 if not reading:
  spoken=spoken.replace('蓮、','れん、').replace('蓮に相談','れんに相談').replace('三本','さんぼん').replace('あと五分','あとごふん').replace('ずつ手で','ずつてで')
 if not reading:spoken=re.sub(r'(です|ます|でしょう|ません|いい)か。',r'\1か？',spoken)
 front=pyopenjtalk.run_frontend(spoken)
 # A selected dictionary entry wins over the default reading of a homograph.
 if reading:
  reading=hira(reading)
  if hira(''.join(w['read'] for w in front))!=reading:
   front=pyopenjtalk.run_frontend(reading)
  if hira(''.join(w['read'] for w in front))!=reading or (reading in ['は','へ','を','わ','え','お','かう','あう','いう']):
   front=[dict(pron=reading,acc=0,chain_flag=-1,mora_size=len(moras(reading)))]
  if len(front)==1 and text in accents and key!='今日|こんにち':front[0]['acc']=accents[text]
 phrases=[]
 for word in front:
  k=hira(word['pron'])
  if not word['mora_size']:
   punct='?' if '？' in k else ','
   if phrases and phrases[-1][0]:phrases.append([[],punct])
   continue
  if not phrases or not phrases[-1][0] or word['chain_flag']!=1:
   phrases.append([[],word['acc']])
  phrases[-1][0].extend(moras(k))
 if phrases and not phrases[-1][0] and phrases[-1][1]!= '?':phrases[-1][1]='.'
 codes=[]; hz=[]; phrase=0; pattern=[]
 def add(seq,f):
  for c in seq:
   if c in vocab:codes.append(vocab[c]);hz.append(round(f))
 for i,(units,drop) in enumerate(phrases):
  if not units:
   add(drop,216);phrase=0
   continue
  if i:add(' ',218)
  end=i+1==len(phrases) or not phrases[i+1][0]
  question=end and i+1<len(phrases) and phrases[i+1][1]=='?'
  base=max(196,222-phrase*6)
  contour=[]
  for j,m in enumerate(units):
   # An initial long, nasal or geminate mora stays with its predecessor.
   high=(j==0 and (drop==1 or len(units)>1 and units[1] in 'んーっ')) or (j>0 and (drop==0 or j<drop))
   contour.append('H' if high else 'L')
   f=base+(57 if high else 0)-min(11,j*2)
   if end and j==len(units)-1 and not reading:
    f=base+71 if question else f-14
   add(ipa(m),f)
  pattern.append(''.join(contour));phrase+=1
 if not codes:
  codes=[vocab[c] for c in g(reading or spoken)[0] if c in vocab]
  hz=[235]*len(codes)
 return [codes,[hz[0] if hz else 220,*hz,hz[-1] if hz else 215]],' '.join(pattern)
if __name__=='__main__':
 mapping={};ids={};patterns={}
 for t in keys:
  seq,pattern=convert(t)
  if not 0<len(seq[0])<500:raise ValueError(t)
  code=hashlib.sha256(('accent2'+str(seq)).encode()).hexdigest()[:16]
  ids[code]=seq;mapping[t]=code
  if '|' in t:patterns[t]=pattern
 Path('data/phonemes.json').write_text(json.dumps(ids,separators=(',',':')))
 Path('app/voice-index.js').write_text('window.JA_VOICE_IDS='+json.dumps(mapping,ensure_ascii=False,separators=(',',':'))+';\nwindow.JA_PITCH='+json.dumps(patterns,ensure_ascii=False,separators=(',',':'))+';\n')
 print(len(ids),'recordings for',len(keys),'keys')
