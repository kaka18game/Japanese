const assert=require('node:assert/strict')
const fs=require('node:fs')
global.window=global
for(const name of ['data','library','grouping','curriculum','i18n','games','grammar','card-thumbs'])require('../app/'+name+'.js')
const {pack,groups}=FI_DATA
const ids=groups.groups.flatMap(g=>g.itemIds)
assert.equal(ids.length,new Set(ids).size)
assert.equal(ids.length,pack.words.length+pack.sentences.length)
const seen=new Set(ids)
for(const w of pack.words){
  assert.ok(seen.has(w.id)&&w.reading&&w.example?.fi,w.lemma)
  assert.ok(w.example.zh && w.example.en,w.lemma)
  assert.equal(FI.itemAudio(w), w.audio?.path || 'kana:'+w.reading)
  assert.ok(w.senses[0].zh&&w.senses[0].en)
  const image=w.senses[0].image
  if(!image.symbol){
    assert.ok(FI_CARD_THUMBS[image.path],image.path)
    assert.equal(fs.readFileSync(image.path).toString('ascii',8,12),'WEBP')
  }
}
for(const s of pack.sentences){
  assert.ok(FI.sentenceTarget(s),s.fiText)
  assert.equal(s.gloss.map(g=>g.token).join(''),s.fiText)
}
for(const c of FI_LIBRARY.chapters){
  const t=c.texts[0]
  assert.equal(c.vocab.length,16)
  assert.equal(t.questions.length,3)
  for(const q of t.questions){
    assert.ok(t.lines.find(l=>l.id===q.lineId))
    assert.ok(q.options.includes(q.answer)&&new Set(q.options).size===3)
  }
}
assert.ok(JA_GRAMMAR.every(g=>g.zh&&g.examples.length))
let tested=0
for(const group of groups.groups){
  assert.ok(group.size>=2&&group.size<=5)
  const small={words:[],sentences:[]}
  const kind=group.kind+'s'
  small[kind]=pack[kind].filter(x=>group.itemIds.includes(x.id))
  for(const mode of group.kind==='sentence'?['cloze']:['cloze','dictation']){
    const questions=FI.buildLetterQuestions(group,small,null,mode)
    for(const q of questions){
      assert.equal(new Set(q.keyboard).size,12)
      const hidden=q.letters.filter((c,i)=>!q.reveal[i])
      assert.ok(hidden.length&&hidden.every(c=>q.keyboard.includes(c)),q.answer)
      tested++
    }
  }
  for(const lang of ['zh','en','both']){
    const rows=FI.buildChoiceQuestions(group,pack,{meaningLang:lang})
    assert.equal(rows.length,group.size)
    for(const row of rows)assert.equal(new Set(row.options.map(o=>o.label)).size,4)
  }
}
assert.equal(FI.learnedPack({groups:{}},pack).words.length,0)
for(const level of FI.JLPT){
  const mistakeIds=pack.words.filter(w=>w.cefr===level).slice(0,4).map(w=>w.id)
  for(const game of [...FI.GAMES,'weak']){
    const variants=FI.gameVariants(game)
    for(const variant of variants.length?variants:[null]){
      const set=FI.buildGame(game,{level,pack,variant,seed:18,mistakeIds})
      const count=FI.gameSize(set)
      assert.ok(count>0&&count<=5,game)
      for(const q of set.questions||[]){
        if(q.chunks)assert.equal([...q.chunks].sort((a,b)=>a.at-b.at).map(c=>c.text).join(''),q.text)
        if(game==='paradigm')assert.equal(q.options.filter(x=>x.correct).length,1)
        if(game==='soundPic')assert.equal(new Set(q.options.map(x=>x.image.path)).size,4)
      }
    }
  }
}
console.log('Validated',ids.length,'items,',groups.groups.length,'groups,',tested,'spelling prompts, readers and game variants')

for (const name of ['segments','voice-index','voice-pack'])require('../app/'+name)
const phonemes=require('../data/phonemes.json')
const lines=Object.keys(JA_SEGMENTS)
for(const w of pack.words){
  assert.ok(JA_SEGMENTS[w.example.fi],w.example.fi)
  assert.ok(JA_VOICE_IDS[w.reading],w.lemma)
}
for(const g of JA_GRAMMAR)for(const e of g.examples||[])assert.ok(JA_SEGMENTS[e.ja])
for(const text of lines){
  const units=JA_SEGMENTS[text]
  assert.equal(units.map(u=>u[0]).join(''),text)
  assert.ok(JA_VOICE_IDS[text],text)
  for(const [s,r,base,pos,meaning,kana] of units){
    if(!r)continue
    assert.ok(JA_VOICE_IDS[r]&&JA_VOICE_IDS[kana],s+' '+base)
    assert.ok(meaning||['助词','助动词'].includes(pos),s)
  }
}
for(const id of Object.values(JA_VOICE_IDS))assert.ok(phonemes[id]?.length)
for(const id of JA_VOICE_PACK)assert.ok(fs.statSync('assets/voice/'+id+'.mp3').size>400)
assert.deepEqual(JA_SEGMENTS['水を一杯ください。'].map(u=>u[0]),['水','を','一杯','ください','。'])
assert.equal(JA_SEGMENTS['この店は何時までですか。'].find(u=>u[0]==='何時')[1],'なんじ')
assert.equal(JA_SEGMENTS['毎朝、牛乳を飲みます。'][4][2],'飲む')
assert.equal(JA_SEGMENTS['このかばんは高いです。'][3][4],'贵，价格高')
assert.equal(JA_SEGMENTS['猫が寝ています。'][2][2],'寝る')
console.log('Verified',lines.length,'segmented lines and',JA_VOICE_PACK.length,'bundled audio files')

// The reader, exercises and their translations must all point at the new story.
assert.equal(FI_LIBRARY.title,'鴨川の風鈴')
const chapterLines=FI_LIBRARY.chapters.flatMap(c=>c.texts[0].lines)
assert.equal(chapterLines.length,175)
const japaneseLines=new Set(chapterLines.map(l=>l.text))
assert.equal(pack.sentences.filter(s=>japaneseLines.has(s.fiText)).length,164)
const story=JSON.stringify([FI_LIBRARY,pack.sentences,pack.words.map(w=>w.example),JA_GRAMMAR])
assert.ok(!/フィンランド|ヘルシンキ|芬兰|赫尔辛基|Finland|Helsinki|四つ目のカップ/i.test(story))
for (const [line,surface,reading] of [
  ['あしたは一日中ひまです。','一日中','いちにちじゅう'],
  ['一昨日、彼は学校を休んだかもしれない。','一昨日','おととい'],
  ['富士山に登るなら上着が必要です。','富士山','ふじさん'],
  ['この箱にはリンゴが五つ入っている。','箱','はこ'],
  ['金がなくなる頃にはもうひと月ある。','金','かね'],
  ['金より銀の指輪の方が好きです。','金','きん'],
  ['七月の京都は暑いです。','七月','しちがつ'],
  ['うん、七条で降りるよ。','七条','しちじょう'],
  ['すみません、中央口はどこですか。','中央口','ちゅうおうぐち'],
  ['蓮、久しぶり！','蓮','れん'],
  ['地下鉄で10分です。','10分','じゅっぷん'],
  ['澄んだ音が部屋中に響きました。','部屋中','へやじゅう']
])assert.equal(JA_SEGMENTS[line].find(w=>w[0]===surface)[1],reading)
assert.equal(JA_SEGMENTS['春は大きなかばんを持っています。'][0][3],'人名')
for(const [phones,hz] of Object.values(phonemes)){
  assert.equal(phones.length+2,hz.length)
  assert.ok(hz.every(n=>Number.isFinite(n)&&n>0))
}
for(const [a,b] of [['雨|あめ','飴|あめ'],['箸|はし','橋|はし']]){
  assert.equal(JA_PITCH[a],'HL')
  assert.equal(JA_PITCH[b],'LH')
  assert.notEqual(JA_VOICE_IDS[a],JA_VOICE_IDS[b])
  assert.deepEqual(phonemes[JA_VOICE_IDS[a]][0],phonemes[JA_VOICE_IDS[b]][0])
}
assert.equal(new Set(FI.BGM_TRACK_IDS).size,9)
for(const id of FI.BGM_TRACK_IDS){
  assert.ok(fs.statSync('assets/sound/'+id+'.mp3').size>200000)
  assert.ok(FI.BGM_I18N.en[id].name)
}
const packed=new Set(JA_VOICE_PACK)
const specs=require('../data/nemo.json')
const index=require('../data/nemo-index.json')
assert.equal(Object.keys(index).length,Object.keys(JA_NEMO_IDS).length)
for(const [key,id] of Object.entries(index)){
  assert.equal(JA_NEMO_IDS[key],id,key)
  assert.ok(specs[id]?.length,key)
}
for(const key of Object.keys(JA_VOICE_IDS))assert.ok(index[key],key)
const cast={'春':10005,'蓮':10001,'祖母':10003,'店員':10007,'美咲':10004,
  '駅員':10000,'職人':10002,'運転手':10000,'子ども':10008,'':10006}
function bundled(t){
  assert.ok(packed.has(index[t]),t)
  return specs[index[t]]
}
for(const l of chapterLines){
  for(const t of [l.text,l.spoken].filter(Boolean))assert.equal(bundled(t)[0][0],cast[l.speaker],t)
}
for(const s of pack.sentences)bundled(s.fiText)
for(const w of pack.words.slice(0,160)){
  bundled(w.lemma+'|'+w.reading)
  bundled(w.example.fi)
}
const pairs=lines.filter(t=>/」\s*「/.test(t))
assert.equal(pairs.length,16)
for(const t of pairs){
  const turns=bundled(t)
  assert.equal(turns.length,2,t)
  assert.notEqual(turns[0][0],turns[1][0],t)
}
assert.equal(JA_PITCH['いいえ|いいえ'],'LHH')
assert.notEqual(index['いいえ|いいえ'],index['家|いえ'])
assert.equal(bundled('大阪から来ましたか。')[0][1],'大阪から来ましたか？')
assert.equal(bundled('いいえ、東京から来ました。')[0][0],cast['春'])
assert.equal(packed.size,704)
assert.equal(fs.readdirSync('assets/voice').filter(f=>f.endsWith('.mp3')).length,packed.size)
console.log('Verified all Kyoto readings, pitch pairs, regional terms and nine music tracks')
