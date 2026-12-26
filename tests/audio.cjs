// Test the actual decoder and service worker with local audio instead of calling Google.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
  try {
    const context=await browser.newContext()
    let bad=true
    await context.route('https://translate.google.com/**', route=>bad ?
      route.fulfill({contentType:'text/html',body:'<html>Error</html>'}) :
      route.fulfill({contentType:'audio/mpeg',path:path.join(__dirname,'../assets/sound/0.mp3')}))
    const page=await context.newPage()
    await page.setViewportSize({width:390,height:844})
    page.on('pageerror',e=>console.error(e.message))
    await page.addInitScript(()=>{window.FI_FAST_TEST=true;localStorage.setItem('nihongo-voice','device')})
    await page.goto(process.env.TEST_URL||'http://127.0.0.1:4173/')
    const readings=await page.evaluate(()=>{
      const spoken=[]
      window.speechSynthesis.speak=u=>spoken.push(u.text)
      window.speechSynthesis.getVoices=()=>[{lang:'ja-JP'}]
      // A native utterance only accepts a native voice; use a test double.
      window.SpeechSynthesisUtterance=class { constructor(text){this.text=text} }
      const {speak}=FI.createPronunciation({app:document,FAST:false,toast:()=>{},t:x=>x})
      for (const w of FI_DATA.pack.words.filter(w=>w.lemma==='今日')) speak(w.lemma,'normal',FI.itemAudio(w))
      return spoken
    })
    assert.deepEqual(readings,['きょう','こんにち'])
    await page.locator('#shell-tabs [data-tab=articles]').evaluate(b=>b.click())
    if(!await page.locator("[data-offline]").count())await page.locator("[data-act=lib-start],[data-act=lib-resume]").first().evaluate(b=>b.click())
    const btn=page.locator('[data-offline]').first()
    const status=async saved=>{
      await page.waitForFunction(saved=>{
        const b=document.querySelector('[data-offline]')
        return b && !b.disabled && b.dataset.saved===String(saved)
      },saved,{timeout:20000})
    }
    await status(false)
    await btn.evaluate(b=>b.click())
    await status(false)
    bad=false
    await btn.evaluate(b=>b.click())
    await status(true)
    await context.setOffline(true)
    await page.reload()
    await page.locator('#shell-tabs [data-tab=articles]').evaluate(b=>b.click())
    if(!await page.locator("[data-offline]").count())await page.locator("[data-act=lib-start],[data-act=lib-resume]").first().evaluate(b=>b.click())
    await status(true)
    await btn.evaluate(b=>b.click())
    await status(false)
    console.log('Passed word readings, rejected invalid audio, saved chapter, offline reload and removal')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
