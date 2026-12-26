// Japanese review activities. Only explicitly completed lessons contribute cards.
;(function(FI){
  const catalog = {
    memory:['记忆翻牌','Memory pairs','找出词语和图片或释义的配对','Match words with pictures or meanings',{pic:['词与图','Pictures'],meaning:['词与义','Meanings']}],
    soundPic:['听音寻图','Listen and find','听日语，选择对应的图片','Choose a picture by ear'],
    sentencePuzzle:['句子拼图','Sentence builder','按日语语序排列词块','Rebuild the Japanese sentence'],
    paradigm:['助词与活用','Word forms','选择合适的助词或动词形式','Choose the right particle or conjugation',{case:['名词与助词','Particles'],verb:['动词活用','Verbs']}],
    flashcard:['自评卡','Recall cards','翻面核对，标记需要复习的词句','Flip and rate your recall',{word:['词汇','Words'],sentence:['句子','Sentences']}],
    weak:['薄弱词专项','Tricky words','拼出易错单词的读音','Spell missed readings in kana']
  }
  FI.GAMES=Object.keys(catalog).filter(k=>k!=='weak')
  FI.gameName=(k,l)=>catalog[k][l==='en'?1:0]
  FI.gameDesc=(k,l)=>catalog[k][l==='en'?3:2]
  FI.gameVariants=k=>Object.keys(catalog[k][4]||{})
  FI.gameVariantName=(k,v,l)=>catalog[k][4]?.[v]?.[l==='en'?1:0]||''
  FI.gameKey=(k,v)=>[k,v||'main'].join(':')
  FI.gamePool=(l,pack,kind)=>(pack[kind+'s']||[]).filter(w=>w.cefr===l)
  FI.gameSize=data=>(data.items||data.questions||data.cards).length
  FI.learnedPack=(state,pack)=>{
    const allowed=new Set(window.FI_DATA.groups.groups.filter(g=>state.groups[g.id]?.status==='completed').flatMap(g=>g.itemIds))
    return Object.fromEntries(['words','sentences'].map(k=>[k,pack[k].filter(w=>allowed.has(w.id))]))
  }
  FI.weakWords=(state,learned)=>{
    const mistake=w=>state.mistakes[w.id]||{}
    return learned.words.filter(w=>mistake(w).count||state.reviews[w.id]?.relearning)
      .sort((a,b)=>(mistake(b).count||0)-(mistake(a).count||0)||String(mistake(b).lastWrongAt||'').localeCompare(mistake(a).lastWrongAt||''))
  }
  function scramble(texts,seed){
    const parts=texts.map((text,at)=>({text,at}))
    const mixed=FI.shuffle(parts,seed)
    if(mixed.length>1&&mixed.every((part,i)=>part.text===texts[i])) mixed.push(mixed.shift())
    return mixed
  }
  FI.buildGame=(game,{level,pack,seed=0,variant,meaningLang,mistakeIds=[]})=>{
    const kind=game==='sentencePuzzle'||variant==='sentence'?'sentence':'word'
    const pool=FI.shuffle(FI.gamePool(level,pack,kind),seed)
    const next=(w,i)=>{
      const meaning=FI.itemMeaning(w,kind),label=FI.itemLabel(w,kind)
      return {id:w.id,itemId:w.id,label,kind,ipa:w.ipa,meaning,...meaning,image:FI.itemImage(w,kind),
        audioText:label,audioFile:FI.itemAudio(w),example:w.example,seed:seed+i}
    }
    const limit=items=>items.slice(0,5)
    if(game==='flashcard'){
      const missed=new Set(mistakeIds)
      pool.sort((a,b)=>Number(missed.has(b.id))-Number(missed.has(a.id)))
      return {game,variant,cards:limit(pool).map(next)}
    }
    if(game==='weak'){
      const words=new Map(pool.map(w=>[w.id,w]))
      return {game,questions:limit(mistakeIds.map(id=>words.get(id)).filter(Boolean)).map((w,i)=>({
        ...next(w,i),text:w.reading,chunks:scramble(Array.from(w.reading.replace(/[ -]/g,'')),seed+i)
      }))}
    }
    if(game==='sentencePuzzle'){
      return {game,questions:limit(pool).map((s,i)=>{
        const pieces=s.gloss.map(g=>g.token),width=Math.ceil(pieces.length/8),blocks=[]
        for(let j=0;j<pieces.length;j+=width)blocks.push(pieces.slice(j,j+width).join(''))
        return {...next(s,i),text:s.fiText,chunks:scramble(blocks,seed+i)}
      })}
    }
    if(game==='paradigm'){
      const usable=pool.filter(w=>w.formType===variant&&new Set(w.forms).size===4)
      return {game,variant,questions:limit(usable).map((w,i)=>{
        const n=(seed+i)%4
        const title=lang=>FI.formLabels(variant,lang).labels[n]
        return {...next(w,i),prompt:{zh:title('zh'),en:title('en')},
          options:FI.shuffle(w.forms.map((text,j)=>({text,correct:j===n})),seed+i*37)}
      })}
    }
    const images=new Set()
    const possible=variant==='meaning'?pool:pool.filter(w=>{
      const url=w.senses[0].image.path
      if(!url||images.has(url))return false
      images.add(url);return true
    })
    const deck=FI.distinctOptions(possible,'word',meaningLang).map(next)
    if(game==='memory'){
      const items=deck.length<2?[]:limit(deck)
      const cards=items.flatMap(w=>[{...w,side:'word',sub:w.ipa},{...w,side:variant==='pic'?'picture':'meaning'}])
      return {game,variant,items,cards:FI.shuffle(cards,seed+73)}
    }
    const questions=deck.length<4?[]:limit(deck).map((w,i)=>{
      const others=FI.shuffle(deck.filter(v=>v.id!==w.id),seed+i).slice(0,3)
      return {...w,options:FI.shuffle([w,...others],seed+17*i)}
    })
    return {game,questions}
  }
})(window.FI)
