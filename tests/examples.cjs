const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.TEST_URL||'http://127.0.0.1:4173/'
;(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  p.setDefaultTimeout(8500)
  try{
    await p.addInitScript(()=>{window.FI_FAST_TEST=true;window.FI_TEST_FIXED_ITEMS=true})
    await p.goto(url,{timeout:30000})
    const click=async s=>p.locator(s).first().click()
    const panel='.ja-inspect[open] '
    const def=()=>p.locator(panel+'.ja-definition').innerText()
    await click('[data-ja=tools]')
    assert.ok(await p.locator('[data-demo=normal]').count())
    await p.locator('.ja-audio-select select').selectOption('device')
    await p.locator('.ja-audio-select select').selectOption('auto')
    await click('[data-close]')
    await click('[data-act=start-group]')
    const unit=s=>'.mem>div>.example button[data-study]:text-is("'+s+'")'
    await click(unit('一杯'))
    assert.match(await def(),/いっぱい/)
    assert.equal(await p.locator('.ja-inspect').evaluate(d=>d.scrollWidth<=d.clientWidth),true)
    await click('[data-step="1"]')
    assert.match(await def(),/くださる/)
    await click('[data-dismiss]')
    await click('[data-act=mem-next]')
    await click(unit('飲みます'))
    const body=await def()
    for(const re of [/飲む/,/飲み＋ます/,/のみます/,/喝/])assert.match(body,re)
    if(process.env.SCREEN)await p.screenshot({path:process.env.SCREEN})
    await click('[data-collect]')
    await click('[data-dismiss]')
    await click('[data-act=focus-close]')
    await p.reload({timeout:30000})
    await click('[data-ja=book]')
    await click('.ja-kept')
    assert.match(await def(),/飲む/)
    await click('[data-dismiss]')
    await click('[data-close]')
    await click('[data-ja=grammar]')
    await p.locator('.ja-filter input').fill('です')
    await click('.ja-list details summary')
    await click('.ja-list details[open] [data-study]')
    await click('[data-dismiss]')
    await click('[data-close]')
    const report=await p.evaluate(async()=>{
      const {play}=FI.createPronunciation({app:document,FAST:false,toast:()=>{},t:x=>x})
      const key='毎朝、牛乳を飲みます。'
      const items=[key,...(FI.Voice.server?['私は学生です。']:[])]
      const log=[]
      for(const item of items){
        const uri=FI.Voice.url(item)
        const ok=await Promise.race([new Promise(resolve=>play(item,'normal',null,resolve)),new Promise(resolve=>setTimeout(()=>resolve(false),15000))])
        log.push([uri?.slice(0,20),ok])
      }
      return log
    })
    console.log(report)
    assert.ok(report.every(([uri,ok])=>uri&&ok))
    assert.deepEqual(errors,[])
    console.log('Passed example selection, inflection analysis, saved items, grammar and MP3 playback')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
