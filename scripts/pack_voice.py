"""Render the first 160 cards and the first 30 cards' study units for portable use."""
from voice_server import Voice,ROOT
from pathlib import Path
import json,sys,subprocess
out=ROOT/'assets/voice'
out.mkdir(exist_ok=True)
voice=Voice(Path(sys.argv[1]))
codes=json.loads(subprocess.check_output(['node','-e',"""
global.window=global; require('./app/data'); require('./app/segments');require('./app/voice-index')
const texts=['びー','えふ','あーる','ゆー','ぜっと',...FI_DATA.pack.words.slice(0,160).flatMap((w,i)=>[w.reading,w.example.fi,
...(i<30?JA_SEGMENTS[w.example.fi].flatMap(u=>[u[1],u[5]]):[])])]
console.log(JSON.stringify([...new Set(texts.map(t=>JA_VOICE_IDS[t]).filter(Boolean))]))
"""],cwd=ROOT))
for i,code in enumerate(codes):
    p=out/(code+'.mp3')
    if not p.exists() or '--all' in sys.argv:
        p.write_bytes(voice.render(code))
    if i%20==0: print(i,len(codes),flush=True)
(ROOT/'app/voice-pack.js').write_text('window.JA_VOICE_PACK='+json.dumps(codes)+';\n')
