const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
  const p=await browser.newPage({viewport:{width:1280,height:840}})
  const exceptions=[]
  p.on('pageerror',e=>{console.error(e.stack);exceptions.push(e.message)})
  p.setDefaultTimeout(5000);p.setDefaultNavigationTimeout(30000)
  const click=async selector=>{await p.locator(selector).first().evaluate(b=>b.click());await p.waitForTimeout(90)}
  const action=name=>click('[data-act='+name+']')
  const tab=name=>click('#shell-tabs-top [data-tab='+name+']')
  const get=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(FI.Store.KEY)))
  try{
    await p.addInitScript(()=>{localStorage.setItem('nihongo-state',JSON.stringify({known:{'69a792520f':true},engine:'browser'}))})
    await p.goto(process.env.TEST_URL||'http://127.0.0.1:4173/')
    if(await p.locator('[data-intro=splash]').count())await click('[data-intro=splash]')
    await click('[data-intro=pick]')
    await click('[data-intro=level][data-level=N4]')
    await click('[data-intro=back]')
    await click('[data-intro=trial]')
    await action('mem-next')
    await p.reload()
    await p.waitForSelector('[data-act=mem-next]')
    await action('focus-close')
    await click('[data-ja=records]')
    assert.ok((await p.locator('.ja-list').innerText()).includes('水'))
    await click('[data-close]')
    await click('#shell-theme')
    await click('#shell-lang')
    assert.equal((await get()).preferences.uiLang,'en')
    await click('#shell-lang')
    await tab('me')
    await action('settings')
    await click('[data-act=me-bgm-preview][data-track=lake]')
    assert.equal(await p.evaluate(()=>FI.Bgm.previewTrack()),'lake')
    await tab('today')
    const id=await p.evaluate(()=>{
      const state=FI.Store.load()
      state.session=null;state.checkpoints={}
      for(const g of ['N5-W-01','N5-W-02','N5-S-01']){
        state.groups[g]={status:'completed',stars:{},attempts:1}
      }
      const id=FI_DATA.groups.groups[0].itemIds[0]
      state.mistakes[id]={count:2,lastWrongAt:new Date().toISOString(),mode:'choice',kind:'word',groupId:'N5-W-01'}
      FI.Store.save(state)
      return id
    })
    await p.addInitScript(()=>{window.FI_FAST_TEST=true})
    await p.reload()
    await action('review-now')
    await action('hint')
    await action('quick-retry')
    const r=(await get()).session.round
    const q=r.questions[0]
    await click('[data-act=pick][data-idx="'+q.options.findIndex(o=>o.id===id)+'"]')
    await tab('games')
    for(const [game,v] of [['paradigm','case'],['paradigm','verb'],['sentencePuzzle'],['flashcard','word'],['flashcard','sentence'],['soundPic']]){
      console.log(game,v||'')
      await click('[data-act=start-game][data-game='+game+']'+(v?'[data-variant='+v+']':''))
      for(let n=0;n<5;n++){
        if(await p.locator('[data-act=game-result-back]').count())break
        if(game==='flashcard'){await action('flash-flip');await click('[data-act=flash-rate][data-known="0"]')}
        else if(game==='sentencePuzzle'){
          await p.evaluate(()=>[...document.querySelectorAll('[data-act=puzzle-pick]')].sort((a,b)=>a.dataset.at-b.dataset.at).forEach(el=>document.querySelector('[data-act=puzzle-pick][data-i="'+el.dataset.i+'"]').click()))
          await action('puzzle-check')
        }
        else if(game==='paradigm')await click('[data-act=game-pick][data-correct="1"]')
        else await action('game-pick')
        if(await p.locator('[data-act=game-next]').count())await action('game-next')
      }
      await action('game-result-back')
      assert.ok((await get()).games[game+':'+(v||'main')].plays)
    }
    await click('[data-act=game-suggestion][data-game=weak]')
    for(let n=0;n<5;n++){
      if(await p.locator('[data-act=game-result-back]').count())break
      while(await p.locator('[data-act=puzzle-pick]:enabled').count())await click('[data-act=puzzle-pick]:enabled')
      await action('puzzle-check')
      await action('game-next')
    }
    assert.equal((await get()).games['weak:main'].plays,1)
    await action('game-result-back')
    await tab('today')
    await action('week-report')
    await tab('me')
    await action('journey')
    assert.deepEqual(exceptions,[])
    console.log('Onboarding, classic markers, resume, music previews, quick review, games, weekly report and passport passed')
  }catch(e){
    console.error(e.message.slice(0,350),(await p.locator('body').innerText()).slice(-300))
    console.error(await p.locator('button:visible').evaluateAll(bs=>bs.slice(-14).map(b=>b.dataset.act||b.dataset.intro||b.dataset.modal)))
    process.exitCode=1
  }finally{await browser.close()}
})()
