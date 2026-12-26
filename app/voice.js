;(function(FI){
  const packaged=new Set(window.JA_VOICE_PACK)
  const server=document.documentElement.dataset.kokoro==='1'
  const id=t=>Object.hasOwn(JA_VOICE_IDS,t)?JA_VOICE_IDS[t]:JA_VOICE_IDS[FI.kanaFold(t)]
  let choice='auto'
  try {choice=localStorage.getItem('nihongo-voice')||'auto'} catch {}
  function url(text){
    if(choice!=='auto')return null
    const code=id(text)
    if(!code)return null
    if(packaged.has(code)){
      const path='assets/voice/'+code+'.mp3'
      return window.FI_MEDIA?.[path]||path
    }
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
  function settings(body,ctx){
    const pick=(zh,en)=>ctx.lang==='en'?en:zh
    const panel=document.createElement('section')
    panel.className='ja-audio-select'
    panel.innerHTML=`<label>${pick('朗读声音','Reading voice')}<select aria-label="${pick('朗读声音','Reading voice')}"></select></label>
      <div class="actions"><button class="btn sm primary" data-demo="normal">${FI.icon('speaker')}${pick('试听','Preview')}</button>
      <button class="btn sm" data-demo="slow">${pick('慢速试听','Slow preview')}</button></div>
      <p lang="ja">毎朝、牛乳を飲みます。</p><p class="tip"></p>`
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
      const b=e.target.closest('[data-demo]')
      if(b)ctx.speak('毎朝、牛乳を飲みます。',b.dataset.demo,null,b)
    }
    const synth=window.speechSynthesis
    synth?.addEventListener?.('voiceschanged',update)
    body.closest('dialog').addEventListener('close',()=>synth?.removeEventListener?.('voiceschanged',update),{once:true})
    body.querySelector('#ja-online').addEventListener('change',update)
  }
  FI.Voice={url,voices,preferred,settings,server}
})(window.FI)
