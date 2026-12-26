const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.TEST_URL||'http://127.0.0.1:4173/'
;(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
  const page=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  page.setDefaultTimeout(4000);page.setDefaultNavigationTimeout(30000)
  const wait=ms=>page.waitForTimeout(ms)
  const act=async selector=>{
    await page.locator(selector).first().evaluate(b=>b.click())
    await wait(55)
  }
  const click=actName=>act('[data-act="'+actName+'"]')
  const tab=name=>act('#shell-tabs [data-tab="'+name+'"]')
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem(FI.Store.KEY)))
  try {
    await page.addInitScript(()=>{window.FI_FAST_TEST=true})
    await page.goto(url)
    for (const name of ['codex','articles','games','me','today']){
      await tab(name)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name)
    }
    await act('[data-ja=kana]')
    await act('[data-script=k]')
    assert.equal(await page.locator('[data-pronounce="ア"]').count(),1)
    await act('[data-close]')
    await act('[data-ja=grammar]')
    await page.fill('.ja-filter input','から')
    assert.ok(await page.locator('.ja-list details').count())
    await act('[data-close]')
    for(const q of ['たべる','タベル','taberu','食べた','食べます']){
      assert.ok(await page.evaluate(q=>FI.Shell.searchWords(q).some(w=>w.lemma==='食べる'),q),q)
    }
    await click('start-group')
    await act('[data-known]')
    await click('mem-next')
    await page.reload()
    assert.equal((await state()).session.round.index,1)
    if(await page.locator('[data-act=resume]').count())await click('resume')
    await click('focus-close')
    await click('resume')
    async function complete(){
      let last, phases=[]
      for(let i=0;i<80;i++){
        const {session:s}=await state()
        if(!s||s.phase==='complete'||await page.locator('[data-act=complete-pause]').count())break
        if(s.phase!==last){last=s.phase;console.log(s.groupId,last);phases.push(last)}
        const r=s.round,q=r.questions?.[r.index]
        if(s.phase==='memorize')await click('mem-next')
        else if(s.phase==='result')await click('result-continue')
        else if(['choice','listen','findImage'].includes(s.phase)){
          const index=q.options.findIndex(o=>o.id===q.itemId)
          await act('[data-act=pick][data-idx="'+index+'"]')
        }else if(s.phase==='match'){
          const id=await page.locator('[data-act=match-left]').first().getAttribute('data-id')
          await click('match-left')
          await act('[data-act=match-right][data-id="'+id+'"]')
        }else {
          for(const [j,ch] of q.letters.entries()){
            if(!q.reveal[j])await act('[data-act=slot-letter][data-letter="'+ch+'"]')
          }
          if(await page.locator('[data-act=submit]').count())await click('submit')
          if(await page.locator('[data-act=next]').count())await click('next')
        }
        await wait(60)
      }
      await page.waitForSelector('[data-act=complete-pause]')
      return phases.filter(v=>v!=='result')
    }
    assert.deepEqual(await complete(),['memorize','choice','listen','findImage','match','cloze','dictation'])
    const first=await state()
    assert.equal(first.groups['N5-W-01'].status,'completed')
    assert.equal(first.groups['N5-W-01'].lastAccuracy,100)
    await click('share-card')
    await page.waitForSelector('#modal-root img')
    await page.keyboard.press('Escape')
    await click('complete-pause')
    await click('go-groups')
    await act('[data-act=start-group][data-id="N5-S-01"]')
    assert.deepEqual(await complete(),['memorize','choice','listen','match','cloze'])
    await click('complete-pause')
    await tab('games')
    await act('[data-act=start-game][data-game=memory][data-variant=pic]')
    for(const id of await page.locator('[data-side=word]').evaluateAll(bs=>bs.map(b=>b.dataset.id))){
      for(const side of ['word','picture'])await act('[data-side='+side+'][data-id="'+id+'"]')
    }
    await wait(400)
    assert.equal((await state()).games['memory:pic'].best,100)
    await click('focus-close')
    await tab('articles')
    await click('lib-start')
    await click('lib-word')
    await act('[data-modal=lib-add]')
    assert.equal(Object.keys((await state()).library.saved).length,1)
    await click('lib-quiz')
    for(let n=0;n<3;n++){
      const k=await page.evaluate(i=>{const q=FI_LIBRARY.chapters[0].texts[0].questions[i];return q.options.indexOf(q.answer)},n)
      await act('[data-act=lib-answer][data-i="'+n+'"][data-idx="'+k+'"]')
    }
    assert.equal((await state()).library.scores['kuppi-ovi'],3)
    assert.equal(await page.evaluate(async()=>{
      const s=FI.Store.load(), {text}=await FI.Store.buildExport(s), parsed=FI.Store.parseImport(text)
      if(!parsed.ok) throw new Error(JSON.stringify(parsed))
      return FI.Store.verifyChecksum(parsed.file)
    }),true)
    assert.deepEqual(errors,[])
    console.log('Browser flow passed')
  } catch(e){
    console.error(e.message.slice(0,480),(await page.locator('body').innerText()).slice(-380))
    console.log(await page.locator('button:visible').evaluateAll(bs=>bs.slice(-15).map(b=>b.dataset.act||b.dataset.modal)))
    process.exitCode=1
  }finally{await b.close()}
})()
