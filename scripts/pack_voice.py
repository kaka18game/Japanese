"""Build the offline voice pack. VOICEVOX Nemo model and cache stay outside Git."""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import argparse
import json
import subprocess

from nemo import ROOT, Engine, digest

def targets():
    return json.loads(subprocess.check_output(['node','-e',r"""
global.window=global
for(const f of ['data','segments','library'])require('./app/'+f)
const words=FI_DATA.pack.words
const accents=['雨|あめ','飴|あめ','橋|はし','箸|はし','端|はし','はし|はし','紙|かみ','髪|かみ','神|かみ']
const basics=['いいえ','いいえ|いいえ','いえ|いえ','家|いえ','ええ|ええ','はい|はい','いい|いい','言う|いう','おばさん','おばあさん|おばあさん','きて','きって','ビル|ビル','ビール|ビール','病院|びょういん','こんにちは','おはよう','ありがとう','お母さん|おかあさん','毎朝、牛乳を飲みます。','いいえ、これは抹茶ではありません。']
const samples=['えふ','富士山|ふじさん','一日中|いちにちじゅう','今日中|きょうじゅう','明日|あす',
  '箱|はこ','金|かね','金|きん','米|こめ','日本|にほん','こんばんは','おはようございます',
  '何時|なんじ','何|なん','何|なに','中央口|ちゅうおうぐち','京都|きょうと','東京|とうきょう',
  '大阪|おおさか','来ました|きました','来る|くる','日本語|にほんご']
const pairs=Object.keys(JA_SEGMENTS).filter(t=>/」\s*「/.test(t))
const book=FI_LIBRARY.chapters.flatMap(c=>c.texts[0].lines.flatMap(l=>[l.text,l.spoken].filter(Boolean)))
const deck=words.slice(0,160)
const rest=[...samples,...deck.map(w=>w.lemma+'|'+w.reading),
...deck.map(w=>w.example.fi),...deck.slice(0,30).flatMap(w=>JA_SEGMENTS[w.example.fi].flatMap(u=>u[1]?[u[0]+'|'+u[1],u[2]+'|'+u[5]]:[])),
...FI_DATA.pack.sentences.map(s=>s.fiText)]
console.log(JSON.stringify({basics:[...accents,...basics],book:[...book,...pairs],rest}))
"""],cwd=ROOT))

def init(folder):
    global engine
    engine=Engine(folder)

def create(item):
    code,spec=item
    assert digest(spec)==code
    try:
        engine.render(spec)
    except Exception as e:
        raise RuntimeError(f'Cannot render {spec}') from e
    return code

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('folder',type=Path)
    parser.add_argument('--jobs',type=int,default=2)
    parser.add_argument('--warm',action='store_true')
    parser.add_argument('--section',choices=['basics','book','rest'])
    args=parser.parse_args()
    table=json.loads((ROOT/'data/nemo-index.json').read_text())
    specs=json.loads((ROOT/'data/nemo.json').read_text())
    cache=args.folder/'clips'
    keys=targets()
    names=[t for part in keys if not args.section or part==args.section for t in keys[part]]
    ids=list(dict.fromkeys(table[t] for t in names))
    pending=[(k,specs[k]) for k in ids if not (cache/(k+'.mp3')).exists()]
    print('Selected',len(ids),'clips, to synthesize',len(pending),flush=True)
    if pending:
        with ProcessPoolExecutor(max_workers=args.jobs,initializer=init,initargs=(args.folder,)) as pool:
            for i,code in enumerate(pool.map(create,pending),1):
                if i%10==0:print(i,len(pending),flush=True)
    if args.warm or args.section:return
    assert all(k in table for k in keys['book'])
    out=ROOT/'assets/voice'
    out.mkdir(exist_ok=True)
    for code in ids:
        file=code+'.mp3'
        if not (out/file).exists():(out/file).write_bytes((cache/file).read_bytes())
    js='window.JA_VOICE_PACK='+json.dumps(ids)+';\nwindow.JA_NEMO_IDS='+json.dumps(table,ensure_ascii=False,separators=(',',':'))+';\n'
    (ROOT/'app/voice-pack.js').write_text(js)
    # Retire obsolete renderings without deleting the previous pack.
    retired=args.folder/'retired'
    retired.mkdir(exist_ok=True)
    for file in out.glob('*.mp3'):
        if file.stem not in ids:
            import shutil
            shutil.move(file,retired/file.name)
    print('Ready',len(ids),flush=True)
if __name__=='__main__':main()
