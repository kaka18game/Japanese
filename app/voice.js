;(function(FI){
  const packaged=new Set(window.JA_VOICE_PACK)
  const nemo=document.documentElement.dataset.nemo==='1'
  const server=nemo||document.documentElement.dataset.kokoro==='1'
  function lookup(table,t){
    const key=Object.hasOwn(table,t)?t:FI.kanaFold(t)
    return Object.hasOwn(table,key)?table[key]:null
  }
  const id=t=>lookup(window.JA_NEMO_IDS||JA_VOICE_IDS,t)
  let choice='auto'
  try {choice=localStorage.getItem('nihongo-voice')||'auto'} catch {}
  function clipPath(code){
    const path='assets/voice/'+code+'.mp3'
    return window.FI_MEDIA?.[path]||path
  }
  function url(text,surface=''){
    if(choice!=='auto')return null
    const code=(surface&&id(surface+'|'+text))||id(text)
    if(packaged.has(code))return clipPath(code)
    if(server&&FI.Island.online()){
      const remote=nemo?code:(surface&&lookup(JA_VOICE_IDS,surface+'|'+text))||lookup(JA_VOICE_IDS,text)
      if(remote)return 'voice/'+remote+'.mp3'
    }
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
  function timingHint(en){
    return en?'Hold the first vowel for two beats, then change to e. Keep all three beats connected.':'前两个「い」连成两拍长音，第三拍换成清楚的「え」。中间不用停顿。'
  }
  function settings(body,ctx){
    const pick=(zh,en)=>ctx.lang==='en'?en:zh
    const panel=document.createElement('section')
    panel.className='ja-audio-select'
    panel.innerHTML=`<label>${pick('朗读声音','Reading voice')}<select aria-label="${pick('朗读声音','Reading voice')}"></select></label>
      <div class="actions"><button class="btn sm primary" data-demo="normal">${FI.icon('speaker')}${pick('试听','Preview')}</button>
      <button class="btn sm" data-demo="slow">${pick('慢速试听','Slow preview')}</button></div>
      <p lang="ja">毎朝、牛乳を飲みます。</p><p class="tip"></p>
      <section class="ja-listen-lab">
        <strong>${pick('两拍和三拍','Two beats or three?')}</strong>
        <p>${timingHint(ctx.lang==='en')}</p>
        <div class="ja-contrasts">
          <button type="button" data-rhythm="家" class="btn sm">${FI.icon('speaker')}<span><b lang="ja">い・え</b><small>${pick('家 · 两拍','House · 2')}</small></span></button>
          <button type="button" data-rhythm="いいえ" class="btn sm">${FI.icon('speaker')}<span><b lang="ja">い・い・え</b><small>${pick('不 · 三拍','No · 3')}</small></span></button>
        </div>
        <button type="button" class="btn sm" data-rhythm="いいえ" data-slow>${FI.icon('speaker')}いいえ · 0.75×</button>
        <details class="ja-more-beats">
          <summary>${pick('再听三组长音和促音','More vowels and double consonants')}</summary>
          <div class="ja-contrasts">${[
            ['おばさん','阿姨','Aunt'],['おばあさん|おばあさん','奶奶','Grandmother'],
            ['ビル|ビル','大楼','Building'],['ビール|ビール','啤酒','Beer'],
            ['きて','来（来て）','Come'],['きって','邮票（切手）','Postage stamp']
          ].map(([key,zh,en])=>`<button class="btn sm" type="button" data-example-audio="${key}">${FI.icon('speaker')}<span><b lang="ja">${key.split('|')[0]}</b><small>${pick(zh,en)}</small></span></button>`).join('')}</div>
          <p>${pick('长音多占一拍。读「きって」时，先用舌尖抵住上齿背后，停一拍再发「て」。','Hold a long vowel for an extra beat. In きって, hold the t closure for one beat before て.')}</p>
        </details>
        <strong>${pick('京都站 · 两人对话','Kyoto Station · Dialogue')}</strong>
        <button type="button" class="ja-exchange" data-exchange>
          <span lang="ja"><span><b>蓮</b>大阪から来ましたか。</span><span><b>春</b>いいえ、東京から来ました。</span></span>
          ${FI.icon('speaker')}
        </button>
        <small>${pick('点听完整问答。内置示范使用','Play both parts. Built-in samples by')} VOICEVOX Nemo</small>
      </section>
      <strong>${pick('东京式重音对比','Tokyo pitch contrast')}</strong>
      <p>${pick('点听内置示范，比较两拍的音高。标记为单词独读时的重音估计。','Listen to the built-in clips and compare the two moras. Pitch estimates are for isolated words.')}</p>
      <div class="ja-contrasts">${[['雨','あめ','雨','Rain'],['飴','あめ','糖果','Candy'],['箸','はし','筷子','Chopsticks'],['橋','はし','桥','Bridge']].map(([word,r,zh,en])=>
        `<button class="btn sm" data-accent="${word}" data-kana="${r}">${FI.icon('speaker')}<span><b lang="ja">${word} ${r}</b><small>${pick(zh,en)}</small></span>${pitch(word,r,ctx.lang==='en')}</button>`).join('')}</div>`
    body.prepend(panel)
    const select=panel.querySelector('select')
    function update(){
      const list=voices()
      select.replaceChildren(new Option(pick('自然朗读 · 分角色','Natural · Multiple speakers'),'auto'),
        new Option(pick('系统日语 · 自动选择','System Japanese · automatic'),'device'),
        ...list.map(v=>new Option(v.name,'device:'+v.voiceURI)))
      select.value=choice
      if(select.selectedIndex===-1)select.value='device'
      panel.querySelector('.tip').textContent=choice==='auto'?
        (server&&FI.Island.online()?pick('课文按角色朗读。新句子首次合成需要几秒，之后可直接播放。','Neural audio. New lines may take a few seconds, then play from cache.'):
        pick('内置 '+packaged.size+' 条自然语音。其余内容使用设备日语或在线朗读。',packaged.size+' built-in clips. Other lines use device or online speech.')):
        (preferred()?.name||pick('未检测到日语语音包。','No Japanese voice detected.'))+
        pick(' · 课文按系统音色朗读。切回「自然朗读」可区分角色。',' · Select Natural to hear different speakers in the reader.')
    }
    update()
    select.onchange=()=>{
      ctx.stopSound()
      choice=select.value
      try {localStorage.setItem('nihongo-voice',choice)} catch {}
      update()
    }
    panel.onclick=e=>{
      const example=e.target.closest('[data-example-audio]')
      if(example){
        const key=example.dataset.exampleAudio
        return ctx.speak(key.split('|')[0],'normal',clipPath(id(key)),example)
      }
      const word=e.target.closest('[data-rhythm]')
      if(word){
        const text=word.dataset.rhythm
        const key=text==='家'?'家|いえ':'いいえ|いいえ'
        return ctx.speak(text,word.hasAttribute('data-slow')?'slow':'normal',clipPath(id(key)),word)
      }
      const exchange=e.target.closest('[data-exchange]')
      if(exchange){
        ctx.stopSound()
        const ask='大阪から来ましたか。', reply='いいえ、東京から来ました。'
        return ctx.play(ask,'normal',clipPath(id(ask)),ok=>{
          if(ok&&exchange.isConnected&&body.closest('dialog')?.open)
            ctx.play(reply,'normal',clipPath(id(reply)),null,exchange)
        },exchange)
      }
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
  FI.Voice={url,voices,pitch,timingHint,preferred,settings,server}
})(window.FI)
