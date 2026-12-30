;(function(FI){
  const packaged=new Set(window.JA_VOICE_PACK)
  const server=document.documentElement.dataset.kokoro==='1'
  const id=t=>Object.hasOwn(JA_VOICE_IDS,t)?JA_VOICE_IDS[t]:JA_VOICE_IDS[FI.kanaFold(t)]
  let choice='auto'
  try {choice=localStorage.getItem('nihongo-voice')||'auto'} catch {}
  function clipPath(code){
    const path='assets/voice/'+code+'.mp3'
    return window.FI_MEDIA?.[path]||path
  }
  function url(text,surface=''){
    if(choice!=='auto')return null
    const code=(surface&&id(surface+'|'+text))||id(text)
    if(!code)return null
    if(packaged.has(code))return clipPath(code)
    if(server&&FI.Island.online())return 'voice/'+code+'.mp3'
    return null
  }
  const voices=()=>[...(window.speechSynthesis?.getVoices?.()||[])].filter(v=>/^ja\b/i.test(v.lang)&&
    (v.localService!==false||FI.Island.online())).sort((a,b)=>rank(b)-rank(a))
  const rank=v=>/natural|neural|premium|enhanced|高品質|高音質/i.test(v.name)?2:v.default?1:0
  function preferred(){
    const list=voices()
    return list.find(v=>'device:'+v.voiceURI===choice)||list[0]
  }
  function pitch(surface,reading,en=false){
    const pattern=window.JA_PITCH?.[surface+'|'+reading]
    if(!/^[HL]{2,8}$/.test(pattern)||!pattern.includes('L')||!pattern.includes('H'))return ''
    const label=en?'Pitch guide':'重音参考'
    const marks=en?pattern:pattern.replaceAll('H','高').replaceAll('L','低')
    return '<span class="jp-pitch" title="'+label+'">'+marks+'</span>'
  }
  function settings(body,ctx){
    const pick=(zh,en)=>ctx.lang==='en'?en:zh
    const panel=document.createElement('section')
    panel.className='ja-audio-select'
    panel.innerHTML=`<label>${pick('朗读声音','Reading voice')}<select aria-label="${pick('朗读声音','Reading voice')}"></select></label>
      <div class="actions"><button class="btn sm primary" data-demo="normal">${FI.icon('speaker')}${pick('试听','Preview')}</button>
      <button class="btn sm" data-demo="slow">${pick('慢速试听','Slow preview')}</button></div>
      <p lang="ja">毎朝、牛乳を飲みます。</p><p class="tip"></p>
      <strong>${pick('东京式重音对比','Tokyo pitch contrast')}</strong>
      <p>${pick('点听内置示范，比较两拍的音高。标记为单词独读时的重音估计。','Listen to the built-in clips and compare the two moras. Pitch estimates are for isolated words.')}</p>
      <div class="ja-contrasts">${[['雨','あめ','雨','Rain'],['飴','あめ','糖果','Candy'],['箸','はし','筷子','Chopsticks'],['橋','はし','桥','Bridge']].map(([word,r,zh,en])=>
        `<button class="btn sm" data-accent="${word}" data-kana="${r}">${FI.icon('speaker')}<span><b lang="ja">${word} ${r}</b><small>${pick(zh,en)}</small></span>${pitch(word,r,ctx.lang==='en')}</button>`).join('')}</div>`
    body.prepend(panel)
    const select=panel.querySelector('select')
    function update(){
      const list=voices()
      select.replaceChildren(new Option(pick('自然朗读 · Kokoro 优先','Natural · Kokoro first'),'auto'),
        new Option(pick('系统日语 · 自动选择','System Japanese · automatic'),'device'),
        ...list.map(v=>new Option(v.name,'device:'+v.voiceURI)))
      select.value=choice
      if(select.selectedIndex===-1)select.value='device'
      panel.querySelector('.tip').textContent=choice==='auto'?
        (server&&FI.Island.online()?pick('日语神经合成。第一次听新句子需等待几秒，之后会使用缓存。','Neural audio. New lines may take a few seconds, then play from cache.'):
        pick('内置 '+packaged.size+' 条自然语音。其余内容使用设备日语或在线朗读。',packaged.size+' built-in clips. Other lines use device or online speech.')):
        (preferred()?.name||pick('未检测到日语语音包。','No Japanese voice detected.'))
    }
    update()
    select.onchange=()=>{
      ctx.stopSound()
      choice=select.value
      try {localStorage.setItem('nihongo-voice',choice)} catch {}
      update()
    }
    panel.onclick=e=>{
      const pair=e.target.closest('[data-accent]')
      if(pair)return ctx.speak(pair.dataset.accent,'normal',clipPath(id(pair.dataset.accent+'|'+pair.dataset.kana)),pair)
      const b=e.target.closest('[data-demo]')
      if(b)ctx.speak('毎朝、牛乳を飲みます。',b.dataset.demo,null,b)
    }
    const synth=window.speechSynthesis
    synth?.addEventListener?.('voiceschanged',update)
    body.closest('dialog').addEventListener('close',()=>synth?.removeEventListener?.('voiceschanged',update),{once:true})
    body.querySelector('#ja-online').addEventListener('change',update)
  }
  FI.Voice={url,voices,pitch,preferred,settings,server}
})(window.FI)
