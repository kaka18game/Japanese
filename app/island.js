// Controls specific to Japanese, sharing the course's pronunciation and progress services.
;(function(FI){
  const dict = window.FI_DATA.pack.words
  const previous = () => {
    try { return JSON.parse(localStorage.getItem('nihongo-state')) || {} } catch { return {} }
  }
  let state, save, context
  const online = ()=>state?.library?.onlineVoice ?? (previous().engine!=='browser')
  const voiceURL = text=>'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ja&q='+encodeURIComponent(text)
  const names={kana:['五十音','Kana'],grammar:['语法','Grammar'],book:['例句本','Example book'],records:['掌握词汇','Known words'],tools:['日语工具','Tools']}
  const label=(key,lang)=>names[key][lang==='en'?1:0]
  const icons={kana:'speaker',grammar:'book',book:'bookmark',records:'check',tools:'sliders'}
  const pick=(cn,en)=>context.lang==='en'?en:cn
  const known=id=>state.library.known?.[id]===true
  function knownButton(id,lang){
    return `<button class="btn sm" data-known="${id}" aria-pressed="${known(id)}">${FI.icon('check')}${lang==='en'?(known(id)?'Known':'Mark known'):(known(id)?'已掌握':'标记掌握')}</button>`
  }
  const shortcuts=lang=>`<nav class="ja-tools">${Object.keys(names).map(key=>`<button class="btn" data-ja="${key}">${FI.icon(icons[key])}${label(key,lang)}</button>`).join('')}</nav>`
  const dialog=document.createElement('dialog')
  dialog.className='ja-panel'
  document.body.append(dialog)
  dialog.addEventListener('keydown',e=>e.stopPropagation())
  dialog.onclose=()=>context.stopSound()
  const kanaRows=[
    'あいうえお a i u e o','かきくけこ ka ki ku ke ko','さしすせそ sa shi su se so',
    'たちつてと ta chi tsu te to','なにぬねの na ni nu ne no','はひふへほ ha hi fu he ho',
    'まみむめも ma mi mu me mo','や・ゆ・よ ya - yu - yo','らりるれろ ra ri ru re ro',
    'わ・・・を wa - - - wo','ん・・・・ n - - - -','がぎぐげご ga gi gu ge go',
    'ざじずぜぞ za ji zu ze zo','だぢづでど da ji zu de do','ばびぶべぼ ba bi bu be bo','ぱぴぷぺぽ pa pi pu pe po'
  ]
  function kana(kata){
    const cells=kanaRows.flatMap(line=>{
      const [text,...latin]=line.split(' ')
      return [...text].map((ch,i)=>{
        if(ch==='・')return '<i></i>'
        const letter=kata?String.fromCharCode(ch.charCodeAt(0)+96):ch
        return `<button class="btn" data-pronounce="${letter}"><b lang="ja">${letter}</b><small>${latin[i]}</small></button>`
      })
    })
    return `<div class="seg"><button class="segbtn ${kata?'':'on'}" data-script="h">平假名</button><button class="segbtn ${kata?'on':''}" data-script="k">片假名</button></div><div class="kana-grid">${cells.join('')}</div>`
  }
  function show(key){
    const {esc,lang}=context
    const sound=(text,path="")=>`<button class="btn sm" data-pronounce="${esc(text)}" data-audio="${esc(path)}" aria-label="${esc(text)}">${FI.icon('speaker')}</button>`
    const prev=previous()
    const panel=dialog
    panel.innerHTML=`<header><h2>${label(key,lang)}</h2><button class="btn sm" data-close aria-label="${pick('关闭','Close')}">${FI.icon('close')}</button></header><div class="ja-content"></div>`
    const body=panel.lastElementChild
    if(key==='book')body.innerHTML=FI.Examples.collection()
    if(key==='kana')body.innerHTML=kana(false)
    if(key==='tools'){
      body.innerHTML=`<label><input type="checkbox" id="ja-online" ${online()?'checked':''}> ${pick('允许在线日语朗读','Allow online pronunciation')}</label>
      <p>${pick('开启后可向本站请求合成朗读。在线备用朗读和部分离线下载会向 Google 发送日语文本。关闭后仅使用内置音频或本机语音。','Enables speech on this site. Online fallback and some chapter downloads send Japanese text to Google.')}</p>
      <hr><p>${pick('旧版课程','Classic lessons')} · ${prev.done?.length||0}　${pick('旧版错题','Classic mistakes')} · ${prev.wrong?.length||0}</p>
      <a class="btn" href="classic.html">${pick('打开旧版与导入旧备份','Open classic and import old backups')}</a>
      <button class="btn" data-sync>${pick('同步旧版掌握标记','Copy classic known words')}</button>`
      panel.querySelector('#ja-online').onchange=e=>{state.library.onlineVoice=e.target.checked;save()}
      FI.Voice.settings(body,context)
    }
    if(key==='grammar'||key==='records'){
      const grammar=key==='grammar'
      const all=grammar?window.JA_GRAMMAR:dict.filter(w=>known(w.id))
      body.innerHTML=`<div class="ja-filter"><input type="search" placeholder="${pick('搜索','Search')}"><select aria-label="JLPT"><option value="">${pick('全部等级','All levels')}</option><option>N5</option><option>N4</option><option>N3</option></select></div><div class="ja-list"></div>`
      const [query,level]=body.firstChild.children
      function paint(){
        const needle=FI.kanaFold(query.value)
        const hits=all.filter(g=>(!level.value||level.value===(g.level||g.cefr))&&FI.kanaFold(grammar?[g.pattern,g.zh,g.meaning,g.romaji,g.formation,g.tags].join(' '):[g.lemma,g.ipa,g.senses[0].zh,g.senses[0].en].join(' ')).includes(needle))
        body.lastChild.innerHTML=`<p>${hits.length} / ${all.length}</p>`+hits.map(g=>grammar?
          `<details class="study-note"><summary>${esc(g.level)} · <b lang="ja">${esc(g.pattern)}</b>　${esc(pick(g.zh,g.meaning))}</summary><p>${esc(g.formation)}</p>
          ${(g.examples||[]).map(x=>`<p lang="ja">${FI.Examples.mark(x.ja)} ${sound(x.ja)}<br><small>${esc(x.en)}</small></p>`).join('')}<p>${esc(g.notes||'')}</p></details>`:
          `<p>${g.cefr} · <b>${esc(g.lemma)}</b>　${esc(g.ipa)} ${sound(g.lemma,FI.itemAudio(g))}<br>${esc(g.senses[0][lang])} ${knownButton(g.id,lang)}</p>`).join('')
      }
      query.oninput=level.onchange=paint
      paint()
    }
    if(!dialog.open)dialog.showModal()
    panel.scrollTop=0
  }
  function action(e){
    const button=e.target.closest('button')
    if(!button)return
    const d=button.dataset
    if(d.ja)show(d.ja)
    if('close' in d)dialog.close()
    if('sync' in d){
      state.library.known={...state.library.known,...previous().known}
      save();show('records')
    }
    if(d.script)dialog.lastElementChild.innerHTML=kana(d.script==='k')
    if(d.pronounce)context.speak(d.pronounce,'normal',d.audio || null,button)
    if(d.known && !d.act){
      state.library.known??={}
      state.library.known[d.known]=!known(d.known)
      save()
      if(dialog.open) show('records')
      else button.outerHTML=knownButton(d.known,context.lang)
    }
  }
  dialog.onclick=action
  FI.Island={shortcuts,knownButton,online,voiceURL,show,
    init(s,persist){
      state=s;save=persist
      if(!state.library.known)state.library.known={...previous().known}
      document.querySelector('#app').addEventListener('click',action)
    },
    bind(app,ctx){context=ctx;state=ctx.state;FI.Examples.bind(ctx,save)}
  }
})(window.FI)

// A visual cue for concepts without a matching Word Atlas image. Keep the actual
// graphic out of session snapshots and use one stable design per entry.
window.FI.pictureURL = function(image){
  if(!image.symbol)return window.FI_MEDIA?.[image.path] || image.path
  const seed=window.FI.hash(image.path)
  const [sky,water,ink]=[
    ['#f8e5c8','#cc7050','#91472f'],['#c9e8e1','#39978e','#155954'],
    ['#d4e7f6','#6492ba','#284974'],['#fde2de','#cf7782','#8e3953']
  ][seed%4]
  const offset=seed%80+10
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
   <rect width="180" height="180" fill="${sky}"/>
   <circle cx="90" cy="85" r="63" fill="#fffcf2"/>
   <path fill="${water}" d="M0 137 Q${offset} 116 90 139 T180 132V180H0Z"/>
   <path fill="${ink}" d="M0 157 Q${offset+35} 180 120 154 T180 163V180H0Z"/>
   <path stroke="#fff" opacity=".7" stroke-width="2" stroke-linecap="round" d="M30 144h26m60 8h18M79 166h31M15 27h30m90 11h26"/>
   <text x="90" y="109" text-anchor="middle" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif" font-size="68" fill="${ink}">${image.symbol}</text>
  </svg>`
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
