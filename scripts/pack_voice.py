"""Pre-render the introductory pack, reading contrasts, and the complete Kyoto reader."""
from voice_server import Voice,ROOT
from pathlib import Path
import json,sys,subprocess
out=ROOT/'assets/voice'
out.mkdir(exist_ok=True)
voice=Voice(Path(sys.argv[1]))
codes=json.loads(subprocess.check_output(['node','-e',"""
global.window=global;for(const f of ['data','segments','voice-index','library'])require('./app/'+f)
const texts=['びー','えふ','あーる','ゆー','ぜっと','雨|あめ','飴|あめ','橋|はし','箸|はし','端|はし','はし|はし','紙|かみ','髪|かみ','神|かみ',
...FI_DATA.pack.words.slice(0,160).flatMap((w,i)=>[w.lemma+'|'+w.reading,w.example.fi,
...(i<30?JA_SEGMENTS[w.example.fi].flatMap(u=>u[1]?[u[0]+'|'+u[1],u[2]+'|'+u[5]]:[]):[])]),
...FI_DATA.pack.sentences.map(s=>s.fiText),
...FI_LIBRARY.chapters.flatMap(c=>c.texts[0].lines.flatMap(l=>[l.text,l.spoken]))]
console.log(JSON.stringify([...new Set(texts.map(t=>JA_VOICE_IDS[t]).filter(Boolean))]))
"""],cwd=ROOT))
for i,code in enumerate(codes):
    clip=voice.render(code)
    if '--warm' not in sys.argv:(out/(code+'.mp3')).write_bytes(clip)
    if i%20==0: print(i,len(codes),flush=True)
if '--warm' not in sys.argv:
    (ROOT/'app/voice-pack.js').write_text('window.JA_VOICE_PACK='+json.dumps(codes)+';\n')
