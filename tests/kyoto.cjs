const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.TEST_URL||'http://127.0.0.1:3000/'
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  p.setDefaultTimeout(10000)
  const click=selector=>p.locator(selector).first().evaluate(b=>b.click())
  const tab=id=>click('#shell-tabs [data-tab='+id+']')
  const shot=async id=>{
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id)
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+id+'.png'})
  }
  try{
    await p.addInitScript(()=>{
      window.FI_SKIP_INTRO=true
      window.testAudio=[]
      window.Audio=class extends Audio {
        constructor(...a){
          super(...a)
          this.addEventListener('playing',()=>testAudio.push([this.dataset.id,this.currentSrc,this.playbackRate]))
        }
      }
    })
    await p.goto(url,{timeout:60000})
    // Exercise the single-file build without allowing any network fallback.
    if(await p.evaluate(()=>Boolean(window.FI_MEDIA)))await p.context().setOffline(true)
    await click('[data-ja=tools]')
    assert.equal(await p.locator('[data-accent]').count(),4)
    await shot('accent')
    const demo=async(selector,expected)=>{
      await p.evaluate(()=>{window.testAudio=[]})
      await p.locator(selector).click()
      await p.waitForFunction(n=>testAudio.length>=n,expected.length,{timeout:15000})
      const played=await p.evaluate(()=>testAudio.map(([id,uri,rate])=>[uri,rate]))
      const want=await p.evaluate(items=>items.map(([key,rate])=>{
        const path='assets/voice/'+JA_NEMO_IDS[key]+'.mp3'
        return [(window.FI_MEDIA?.[path]||new URL(path,document.baseURI).href),rate]
      }),expected)
      assert.deepEqual(played,want)
    }
    await demo('[data-rhythm="家"]',[['家|いえ',1]])
    await demo('[data-rhythm="いいえ"]:not([data-slow])',[['いいえ|いいえ',1]])
    await demo('[data-rhythm][data-slow]',[['いいえ|いいえ',.75]])
    await demo('[data-exchange]',[['大阪から来ましたか。',1],['いいえ、東京から来ました。',1]])
    await p.locator('.ja-more-beats summary').click()
    for(const key of await p.locator('[data-example-audio]').evaluateAll(bs=>bs.map(b=>b.dataset.exampleAudio))){
      await demo('[data-example-audio="'+key+'"]',[[key,1]])
    }
    await p.evaluate(()=>{window.testAudio=[]})
    await p.locator('.ja-audio-select select').selectOption('device')
    for(const [i,word] of ['雨','飴','箸','橋'].entries()){
      await p.locator('[data-accent="'+word+'"]').click()
      await p.waitForFunction(n=>testAudio.length>n,i)
    }
    await p.locator('.ja-audio-select select').selectOption('auto')
    const heard=await p.evaluate(async()=>{
      const {play}=FI.createPronunciation({app:document,FAST:false,toast:()=>{},t:t=>t})
      const ids=[]
      for(const b of document.querySelectorAll('[data-accent]')){
        const {accent,kana}=b.dataset
        const path=FI.Voice.url(kana,accent)
        if(!path||!await new Promise(resolve=>play(accent,'normal','kana:'+kana,resolve)))return []
        ids.push(path)
      }
      const chapters=FI_LIBRARY.chapters
      const end=chapters.at(-1).texts[0].lines.at(-1).text
      const casual=chapters[0].texts[0].lines.find(l=>l.spoken).spoken
      for(const line of [casual,end,'「宿題はもうしましたか。」「いいえ、まだしていません。」']){
        if(!FI.Voice.url(line)||!await new Promise(resolve=>play(line,'normal',null,resolve)))return 0
      }
      return new Set(ids).size
    })
    assert.equal(heard,4)
    await click('[data-close]')
    await tab('articles')
    await shot('kyoto')
    await click('[data-act=lib-start]')
    await shot('reader')
    // Confirm the reader itself selects the same clips as the listening lab.
    for(const text of ['大阪から来ましたか。','いいえ、東京から来ました。']){
      const i=await p.evaluate(t=>FI_LIBRARY.chapters[0].texts[0].lines.findIndex(l=>l.text===t),text)
      await demo('[data-act="lib-line-play"][data-i="'+i+'"]',[[text,1]])
    }
    await click('.lib-line button[data-study]:text-is("春")')
    assert.match(await p.locator('.ja-inspect[open] .ja-definition').innerText(),/人名/)
    await click('[data-dismiss]')
    await click('.lib-line button[data-study]:text-is("中央口")')
    assert.match(await p.locator('.ja-inspect[open] .ja-definition').innerText(),/ちゅうおうぐち/)
    await shot('central')
    await click('[data-dismiss]')
    await tab('me')
    await click('[data-act=settings]')
    assert.equal(await p.locator('[data-act=me-bgm-track]').count(),9)
    for(const id of ['kamogawa','kissaten','enoden','hanabi']){
      const selector='[data-act=me-bgm-preview][data-track='+id+']'
      await p.locator(selector).click()
      await p.waitForFunction(id=>testAudio.some(([name])=>name===id),id)
    }
    await click('[data-act=me-bgm-track][data-track=hanabi]')
    await shot('bgm')
    await tab('me')
    await click('[data-act=journey]')
    await shot('japan')
    assert.ok((await p.locator('body').innerText()).includes('东京'))
    assert.deepEqual(errors,[])
    console.log('Passed dialogue and timing playback, Tokyo pitch pairs, Kyoto word study, all four music previews and Japan passport')
  }catch(e){
    console.error(errors,(await p.locator('body').innerText()).slice(-250))
    console.error(e.message.slice(0,310))
    process.exitCode=1
  }finally{await browser.close()}
})()
