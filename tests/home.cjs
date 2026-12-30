const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const url = process.env.TEST_URL || 'http://127.0.0.1:3000/'
;(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args:['--no-sandbox']})
  const p = await browser.newPage({viewport:{width:1140,height:760}})
  p.setDefaultTimeout(8500)
  p.setDefaultNavigationTimeout(45000)
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  const act = async name => {
    await p.locator('[data-act="'+name+'"]').first().click()
    await p.waitForTimeout(80)
  }
  const current = () => p.evaluate(() => JSON.parse(localStorage.getItem(FI.Store.KEY)).session)
  const check = async (width, name) => {
    await p.setViewportSize({width,height:760})
    await p.locator('.practice-links').waitFor()
    assert.ok(await p.evaluate(() => {
      const buttons = [...document.querySelectorAll('.practice-link')]
      return buttons.length === 3 && buttons.every(b => {
        const box=b.getBoundingClientRect()
        return box.bottom < innerHeight && box.left >= 0 && box.right <= innerWidth && b.scrollWidth <= b.clientWidth
      })
    }),name)
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})
  }
  try {
    await p.addInitScript(() => {window.FI_FAST_TEST = true})
    await p.goto(url)
    const standalone = await p.evaluate(() => Boolean(window.FI_MEDIA))
    if (standalone) await p.context().setOffline(true)
    await act('practice-review')
    await p.locator('[data-modal=practice-word]').click()
    assert.equal((await current()).groupId,'N5-W-01')
    await act('mem-next')
    await act('focus-close')
    await act('practice-sentence')
    assert.equal((await current()).groupId,'N5-S-01')
    for(let i=0;i<5;i++)await act('mem-next')
    assert.equal((await current()).phase,'choice')
    await act('focus-close')
    assert.equal(await p.locator('.today-card [data-act=resume]').innerText(),'继续学句子')
    if(process.env.SHOTS)await p.waitForTimeout(3000)
    await check(1140,'desktop')
    await check(390,'mobile')
    await check(320,'small')
    await act('practice-word')
    assert.equal((await current()).round.index,1)
    await act('focus-close')
    if (standalone) await p.context().setOffline(false)
    await p.reload()
    await act('practice-sentence')
    assert.equal((await current()).phase,'choice')
    await act('focus-close')
    await p.evaluate(() => {
      const state=FI.Store.load()
      state.session=null
      state.checkpoints={}
      state.groups['N5-W-01']={status:'completed',completedAt:new Date().toISOString()}
      state.groups['N5-W-02']={status:'completed',completedAt:'2025-01-01T10:00:00Z'}
      state.preferences.uiLang='en'
      state.preferences.theme='dark'
      FI.Store.save(state)
    })
    await p.reload()
    await check(320,'english')
    await act('practice-review')
    const recap=await current()
    assert.ok(recap.review && recap.recap && recap.kind==='word')
    assert.deepEqual(recap.itemIds,await p.evaluate(()=>FI_DATA.groups.groups[0].itemIds))
    await act('focus-close')
    const ids=await p.evaluate(() => {
      const state=FI.Store.load()
      state.session=null
      state.checkpoints={}
      const ids=['N5-S-01','N5-W-01'].map((groupId,i)=>{
        const g=FI_DATA.groups.groups.find(g=>g.id===groupId)
        const id=g.itemIds[0]
        state.mistakes[id]={count:3-i,kind:g.kind,groupId,mode:'choice',lastWrongAt:new Date().toISOString()}
        return id
      })
      FI.Store.save(state)
      return ids
    })
    await p.reload()
    await act('review-now')
    assert.deepEqual((await current()).itemIds,[ids[0]])
    await act('focus-close')
    // Old releases stored sentence and word reviews under one key.
    await p.evaluate(()=>{
      const s=FI.Store.load()
      s.session.groupId=FI.Store.REVIEW_ID
      FI.Store.save(s)
    })
    await p.reload()
    await act('practice-review')
    const quick=await current()
    assert.ok(quick.quick)
    assert.deepEqual(quick.itemIds,[ids[1]])
    await act('focus-close')
    await act('practice-word')
    assert.equal((await current()).groupId,'N5-W-03')
    await act('focus-close')
    await p.reload()
    await act('practice-review')
    assert.equal((await current()).startedAt,quick.startedAt)
    assert.ok(await p.evaluate(()=>FI.Store.pending(FI.Store.load(),true,'sentence')?.quick))
    assert.deepEqual(errors,[])
    console.log('Home shortcuts passed on desktop and mobile, including resume, review, old checkpoints and empty state')
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
