const fs=require('node:fs'),assert=require('node:assert/strict')
global.window=global
require('../app/data');require('../app/library');require('../app/segments');require('../app/grouping')
const book=FI_LIBRARY,{pack}=FI_DATA
const load=file=>fs.readFileSync('data/kyoto/'+file+'.txt','utf8').trim()
const story=load('story').split(/^# /m).slice(1)
const ex=load('exercises').split('\n').map(s=>s.split('|'))
const changes=new Map(load('examples').split('\n').map(s=>{const [token,fi,zh,en]=s.split('|');return [token,{fi,zh,en,token}]}))
for(const w of pack.words)if(changes.has(w.lemma)&&!(w.lemma==='今日'&&w.reading==='こんにち'))w.example=changes.get(w.lemma)
const writes=(file,name,obj,post='')=>fs.writeFileSync('app/'+file+'.js','// Japanese Island · see CREDITS.md\nwindow.'+name+' = '+JSON.stringify(obj)+';\n'+post)
const key=(lemma,kana)=>lemma+'|'+FI.kanaFold(kana)
const dict=new Map(pack.words.slice().reverse().map(w=>[key(w.lemma,w.reading),w]))
const notes={},short=[],phrases={}
Object.assign(book,{id:'kyoto',title:'鴨川の風鈴',source:'日语岛 · 京都篇',wordForms:{},format:'japanese-island-library'})
pack.version=FI_DATA.groups.contentVersion='island-kyoto-2'
for(const [i,c] of book.chapters.entries()){
 // Reader progress belongs to the new story. Keep the corresponding course
 // exercise IDs stable so that the pre-existing group and review links work.
 const slot=['ovi','laatikko','aika','paju','perhe','reitti','ikkuna','kutsu','juhlat'][i]
 const t=c.texts[0]
 t.id=c.id='kyoto-'+(i+1)
 const [head,...src]=story[i].trim().split('\n')
 const [title,zh,en]=head.split('|')
 t.title=c.title=title;t.titleTranslation={zh,en}
 assert.equal(src.length,t.lines.length)
 const vocab=new Map()
 for(const [j,l] of t.lines.entries()){
  const number=String(j+1).padStart(2,'0')
  l.id=t.id+'-'+number
  const [text,z,e,spoken]=src[j].split('|')
  assert.ok(z&&e)
  l.speaker=text.includes(':')?text.split(':')[0]:''
  l.text=text.slice(text.indexOf(':')+1)
  l.translation={zh:z,en:e}
  if(spoken)l.spoken=spoken;else delete l.spoken
  // Select a sense by base form AND reading, and leave names out of the dictionary.
  const units=JA_SEGMENTS[l.text]
  if(!units){
    assert.ok(process.argv.includes('--prepare'),'Run with --prepare, then analyze.py before rebuilding: '+l.text)
    continue
  }
  const chunks=units.map(u=>u[0])
  const lookup=([s,r,b,p,m,k])=>p==='人名'?null:dict.get(key(b,k))
  for(const u of units){
   const w=lookup(u)
   if(!w||(!/[一-龯ァ-ヶ]/.test(w.lemma)&&w.lemma.length<3))continue
   vocab.set(w.lemma,{id:'lib:'+c.id+':'+w.id,wordId:w.id,fi:w.lemma,surface:u[0],standard:'',zh:w.senses[0].zh,en:w.senses[0].en})
   book.wordForms[u[0]]=w.id
  }
  const candidates=units.filter(([s,r,b,p])=>r&&p!=='人名'&&l.text.split(s).length===2)
  const target=candidates.find(u=>lookup(u)&&u[0].length>1)||candidates.sort((a,b)=>b[0].length-a[0].length)[0]
  const answer=target?.[0],w=target&&lookup(target)
  const card=pack.sentences.find(s=>s.id==='s-kuppi-'+slot+'-'+number)
  if(card){
    assert.ok(answer,l.text)
    Object.assign(card,{fiText:l.text,zhText:z,enText:e,answer,gloss:chunks.map(token=>({token})),hint:w?[w.senses[0].zh,w.senses[0].en]:[z,e]})
  }
  if(w)notes[l.id]={anchor:answer,zh:target[1]+' · '+w.senses[0].zh,en:target[1]+' · '+w.senses[0].en}
 }
 c.vocab=[...vocab.values()].slice(0,16)
 console.log(title,c.vocab.length)
 const [n,anchor,cn,eng,goal,task]=ex[i*4]
 const row=t.lines[n-1];assert.ok(row.text.includes(anchor),row.text+' / '+anchor)
 const spoken=t.lines.find(l=>l.spoken)
 t.note=[anchor,anchor,cn,eng];notes[row.id]={anchor,zh:cn,en:eng}
 t.study={goal:{fi:title,zh:goal,en:task},pattern:{fi:row.text,zh:cn,en:eng},usage:{fi:spoken.text+' → '+spoken.spoken,zh:'前一句用于礼貌交流。后一句适合熟人之间，注意语尾变化。',en:'Compare the polite line with its casual counterpart.'},exercise:{fi:row.text.replace(anchor,'___'),zh:'补全句型，再用自己的话说一遍。',en:'Complete the pattern and try a new sentence.'},solution:{fi:row.text,zh:goal,en:task}}
 t.questions=ex.slice(i*4+1,i*4+4).map(([index,fi,zh,en,answer,b,c],k)=>{
  const options=[b,c];options.splice((i*2+k)%3,0,answer)
  return {fi,zh,en,options,answer,lineId:t.lines[index-1].id}
 })
 const mini='mini-kyoto-'+i,q=t.questions[0]
 const snippet=t.lines.slice(0,5)
 assert.ok(snippet.some(l=>l.id===q.lineId))
 short.push([mini,'N'+(5-Math.floor(i/3)),title,zh,en,snippet.map(l=>[l.text,l.translation.zh,l.translation.en]),anchor,cn,eng,q.fi,q.options,q.options.indexOf(q.answer)])
 phrases[mini]=c.vocab.filter(w=>snippet.some(l=>JA_SEGMENTS[l.text]?.some(u=>u[2]===w.fi&&u[3]!=='人名'))).slice(0,6).map(w=>[w.fi,w.zh,w.en])
}
writes('data','FI_DATA',FI_DATA)
writes('library','FI_LIBRARY',book)
if(process.argv.includes('--prepare'))process.exit(0)
writes('line-notes','JA_NOTES',notes,'window.FI.lineNotes = new Map(Object.entries(window.JA_NOTES))\n')
const f='app/short-reads.js'
const code=fs.readFileSync(f,'utf8')
fs.writeFileSync(f,code.slice(0,code.indexOf(' const lessons='))+' const lessons='+JSON.stringify(short)+',phrases='+JSON.stringify(phrases)+',levels=["N5","N4","N3"]\n'+code.slice(code.indexOf('  const shelf =')))
const csv=s=>'"'+String(s).replaceAll('"','""')+'"'
fs.writeFileSync('data/sentences.csv','\ufeff'+[['id','JLPT','日本語','中文','English','填空'],...pack.sentences.map(s=>[s.id,s.cefr,s.fiText,s.zhText,s.enText,s.answer])].map(row=>row.map(csv).join(',')).join('\r\n')+'\r\n')
