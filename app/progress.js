/* Derived learning progress. Store first award dates separately because
   later review answers and removals can change the underlying evidence. */
(function () {
  const FI = window.FI
  const groups = window.FI_DATA.groups.groups
  const courseIds = new Set(groups.flatMap(group => group.itemIds))

  function counts(state) {
    const words = new Set()
    let completed = 0
    for (const group of groups) {
      if (state.groups[group.id]?.status !== 'completed') continue
      completed++
      if (group.kind === 'word') for (const id of group.itemIds) words.add(id)
    }
    return { completed, words: words.size }
  }

  // Preserve the original study-day thresholds and rewards.
  const stops = [
    ['東京','东京','浅草寺',0,0,[138.0, 164.6]],
    ['横浜','横滨','赤レンガ倉庫',3,1,[136.4, 168.8]],
    ['鎌倉','镰仓','鶴岡八幡宮',5,2,[135.5, 170.9]],
    ['箱根','箱根','芦ノ湖',7,2,[130.0, 172.8]],
    ['川越','川越','時の鐘',10,1,[134.8, 161.3]],
    ['日光','日光','東照宮',14,1,[136.0, 147.8]],
    ['長野','长野','善光寺',18,4,[121.9, 149.4]],
    ['松本','松本','松本城',22,1,[119.7, 156.3]],
    ['金沢','金泽','兼六園',26,1,[106.6, 151.0]],
    ['高山','高山','宮川朝市',30,4,[112.6, 157.8]],
    ['名古屋','名古屋','名古屋城',37,0,[109.0, 173.1]],
    ['静岡','静冈','三保の松原',45,3,[125.2, 175.8]],
    ['京都','京都','清水寺',52,1,[97.8, 176.0]],
    ['宇治','宇治','平等院',60,1,[98.1, 177.8]],
    ['奈良','奈良','奈良公園',70,1,[98.4, 181.1]],
    ['大阪','大阪','通天閣',80,0,[95.1, 181.6]],
    ['神戸','神户','メリケンパーク',90,0,[92.0, 181.0]],
    ['姫路','姬路','姫路城',100,1,[86.9, 178.6]],
    ['岡山','冈山','後楽園',115,1,[79.4, 181.3]],
    ['倉敷','仓敷','美観地区',130,1,[77.7, 182.4]],
    ['尾道','尾道','千光寺',145,1,[72.0, 185.4]],
    ['広島','广岛','平和記念公園',160,0,[64.5, 185.8]],
    ['廿日市','廿日市','厳島神社',180,2,[63.2, 187.2]],
    ['松山','松山','道後温泉',200,1,[67.9, 194.4]],
    ['福岡','福冈','大濠公園',225,0,[43.8, 198.6]],
    ['長崎','长崎','グラバー園',250,0,[38.7, 212.3]],
    ['熊本','熊本','熊本城',275,1,[47.1, 211.0]],
    ['別府','别府','海地獄',300,3,[54.9, 202.9]],
    ['鹿児島','鹿儿岛','桜島',330,3,[46.5, 230.6]],
    ['那覇','那霸','首里城',365,1,[17.2, 316.5]],
    ['仙台','仙台','瑞鳳殿',410,1,[148.7, 124.0]],
    ['盛岡','盛冈','盛岡城跡公園',460,4,[151.5, 100.8]],
    ['青森','青森','青森ベイブリッジ',520,4,[147.4, 82.7]],
    ['函館','函馆','五稜郭',580,5,[147.5, 67.2]],
    ['小樽','小樽','小樽運河',650,5,[150.0, 44.8]],
    ['札幌','札幌','時計台',730,4,[153.5, 47.0]],
  ].map(([name, zh, landmark, day, scene, point], index) => ({
    name, zh, landmark, day, scene, point, index, chapter: Math.floor(index / 6), greeting: `${name}へようこそ！`
  }))
  const auroraDay = stops[17].day

  function journey(state) {
    const { days, total } = FI.Streak.streakStats(state)
    const current = stops.filter(s => s.day <= total).at(-1)
    const next = stops[current.index + 1]
    const percent = next ? 100 * (total - current.day) / (next.day - current.day) : 100
    const chapters = Math.floor((current.index+1)/6)
    return { days, total, current, next, percent, chapters, aurora: total >= auroraDay, remaining: next ? next.day - total : 0 }
  }

  // Stars reflect practice, independent of the level of the course studied.
  const ranks = [
    [0, '種', '种子', 'Seed'], [30, '芽', '嫩芽', 'Sprout'],
    [90, '苗', '幼苗', 'Sapling'], [180, '白樺', '白桦', 'Birch'],
    [300, '松', '松树', 'Pine'], [480, '森', '森林', 'Forest'],
    [720, '湖', '湖泊', 'Lake'], [1000, '丘', '北境山丘', 'Fell'],
    [1300, 'オーロラ', '极光', 'Northern lights'], [1650, '白夜', '午夜太阳', 'Midnight sun'],
    [2000, '北極星', '北极星', 'North star'], [2400, '忍耐', '坚韧之心', 'Perseverance'],
  ].map(([min, fi, zh, en], i) => ({ min, fi, zh, en, level: i + 1 }))
  function growth(state) {
    const stars = FI.Study.totalStars(state)
    const current = ranks.filter(r => r.min <= stars).at(-1)
    const next = ranks[current.level]
    return { stars, current, next, remaining: next ? next.min - stars : 0,
      percent: next ? 100 * (stars - current.min) / (next.min - current.min) : 100 }
  }

  // Old milestone IDs stay intact, including each original award date.
  const families = {
    start: ['start', 'groups30', 'groups100'],
    words: ['words', 'words100', 'words300', 'words500'],
    days14: ['days14', 'days60', 'days180'],
    read: ['read', 'read10', 'read20'],
    play: ['play', 'variety'],
  }
  function series(list) {
    const buckets = new Map()
    for (const b of list) {
      const id = b.family || Object.keys(families).find(k => families[k].includes(b.id)) || b.id
      if (!buckets.has(id)) buckets.set(id, [])
      buckets.get(id).push(b)
    }
    return [...buckets].map(([id, stages]) => {
      stages.sort((a, b) => a.goal - b.goal)
      const earned = stages.filter(b => b.earned)
      const latest = earned.at(-1)
      const next = stages.find(b => !b.earned)
      return { ...(latest || next), id, stages, tier: earned.length, next, latest, earned: !!latest }
    })
  }

  const themes = ['はじめの一歩','日常生活','自分の言葉']
  function courses(state) {
    return FI.Study.levelProgress(state).map(({ level, done, total }, index) => {
      const sample = FI.isSampleLevel(level)
      const known = new Set()
      for (const group of groups) {
        if (group.level === level && state.groups[group.id]?.status === 'completed') {
          for (const id of group.itemIds) known.add(id)
        }
      }
      const delayed = [...known].filter(id => FI.Store.reviewIntervals.some(days =>
        days >= 7 && state.unaided?.[days]?.[id]?.[1] === true)).length
      const score = state.courseChecks?.[level] ?? 0
      const finished = done === total && total > 0
      const consolidated = !sample && finished && delayed >= 20 && score >= 8
      const stage = sample ? Number(finished) : consolidated ? 3 : finished ? 2 : Number(done > 0)
      return { level, done, total, title: themes[index], sample, score, delayed, stage }
    })
  }

  function exam(state, level, seed) {
    if (!courses(state).some(c => c.level === level && !c.sample && c.stage >= 2)) return []
    const questions = ['word', 'sentence'].flatMap((kind, i) => {
      const itemIds = groups.filter(g => g.level === level && g.kind === kind).flatMap(g => g.itemIds)
      const scopeIds = FI.shuffle(itemIds, seed + i).slice(0, 5)
      return FI.buildChoiceQuestions({ kind, level, itemIds, id:level }, window.FI_DATA.pack, {
        seed: seed + i, scopeIds, optionCount: 4, meaningLang: 'both',
      }).map(q => ({ ...q, kind }))
    })
    return questions.length === 10 ? FI.shuffle(questions, seed + 2) : []
  }

  const categories = ['course', 'vocab', 'habit', 'reading', 'recall', 'games', 'listening', 'culture']
  function badges(state, { completed, words } = counts(state)) {
    const played = new Set()
    let perfect = false
    for (const game of [...FI.GAMES, 'weak']) {
      const variants = FI.gameVariants(game)
      for (const variant of variants.length ? variants : [null]) {
        const record = state.games[FI.gameKey(game, variant)]
        if (!(record?.plays > 0)) continue
        played.add(game)
        if (game !== 'flashcard' && record.best === 100) perfect = true
      }
    }
    const { current, longest, total, days } = FI.Streak.streakStats(state)
    const read = Object.values(state.library.read).filter(Boolean).length
    const saved = Object.keys(state.library.saved ?? {}).length
    // A badge counts each card once per interval, using its newer observation.
    const samples = days => {
      const latest = new Map(Object.entries(state.recall?.[days] ?? {}))
      for (const [id, sample] of Object.entries(state.unaided?.[days] ?? {})) {
        if (!latest.has(id) || sample[0] >= latest.get(id)[0]) latest.set(id, sample)
      }
      return [...latest].filter(([id]) => courseIds.has(id))
    }
    const correct = days => samples(days).filter(([, value]) => value[1] === true).length
    const reviewed = FI.Store.reviewIntervals.some(days => samples(days).length)
    const badge = (category, id, icon, value, goal) => {
      value = Math.max(0, Math.floor(Number(value) || 0))
      const date = state.badgeDates?.[id]
      const earned = Boolean(date) || value >= goal
      return { id, icon, category, date, earned, value: earned ? goal : value, goal }
    }
    const list = [
      badge('course', 'start', 'sparkles', completed, 1),
      badge('course', 'stars', 'star', FI.Study.totalStars(state), 30),
      badge('course', 'groups30', 'layers', completed, 30),
      badge('course', 'groups100', 'medal', completed, 100),
      badge('vocab', 'words', 'layers', words, 50),
      badge('vocab', 'words100', 'codex', words, 100),
      badge('vocab', 'words300', 'book', words, 300),
      badge('vocab', 'words500', 'globe', words, 500),
      // Keep a completed streak, but show a learner the live run while working towards it.
      badge('habit', 'week', 'flame', longest >= 7 ? longest : current, 7),
      badge('habit', 'days14', 'calendar', total, 14),
      badge('habit', 'days60', 'today', total, 60),
      badge('habit', 'days180', 'moon', total, 180),
      badge('reading', 'read', 'book', read, 3),
      badge('reading', 'read10', 'articles', read, 6),
      badge('reading', 'read20', 'globe', read, 9),
      badge('reading', 'saved10', 'bookmark', saved, 10),
      badge('recall', 'firstDue', 'refresh', Number(reviewed), 1),
      badge('recall', 'weekRecall', 'check', correct(7), 10),
      badge('recall', 'longRecall', 'clock', correct(14), 20),
      badge('recall', 'month', 'calendar', Number(samples(30).length > 0), 1),
      badge('games', 'play', 'games', played.size, 1),
      badge('games', 'variety', 'target', played.size, 3),
      badge('games', 'perfect', 'trophy', Number(perfect), 1),
      badge('games', 'drill', 'zap', state.games[FI.gameKey('weak')]?.plays ?? 0, 10),
    ]

    const complete = groups.filter(g => state.groups[g.id]?.status === 'completed')
    const sentences = new Set(complete.filter(g => g.kind === 'sentence').flatMap(g => g.itemIds)).size
    const mastered = mode => complete.filter(g => state.groups[g.id].stars?.[mode] === 3).length
    const extend = (category, family, icon, value, thresholds) => {
      for (const goal of thresholds) {
        const id = family + 'At' + goal
        list.push({ ...badge(category, id, icon, value, goal), family, label: family })
      }
    }
    let weeks = 0, returns = 0
    const dates = days.map(day => Date.parse(day + 'T00:00:00Z') / 86400000)
    dates.forEach((d, i) => {
      if (new Date(d * 86400000).getUTCDay() === 0 && d - dates[i - 6] === 6) weeks++
      if (d - dates[i - 1] >= 8 && dates[i + 2] - d === 2) returns++
    })
    const double = complete.filter(g => FI.PRACTICE_MODES.filter(m => state.groups[g.id].stars?.[m] === 3).length >= 2).length
    extend('habit', 'fullWeeks', 'calendar', weeks, [1, 4, 12, 24, 52, 100])
    extend('habit', 'rebound', 'refresh', returns, [1])
    extend('course', 'precise', 'target', double, [1, 5, 10, 25, 50, 100, 150, 200])
    extend('recall', 'weekRecall', 'check', correct(7), [25, 50, 100, 200, 500])
    extend('recall', 'longRecall', 'clock', correct(14), [50, 100, 200, 500])
    extend('course', 'start', 'layers', completed, [10, 60, 150, 200])
    extend('course', 'stars', 'star', FI.Study.totalStars(state), [100, 500, 1000, 2000])
    extend('vocab', 'words', 'codex', words, [200, 750, 900])
    extend('vocab', 'sentences', 'book', sentences, [10, 30, 60, 100, 130])
    extend('habit', 'week', 'flame', Math.max(current, longest), [14, 30, 60, 100, 365])
    extend('habit', 'days14', 'today', total, [30, 100, 365, 730, 1000])
    extend('reading', 'saved10', 'bookmark', saved, [25, 50, 100])
    extend('games', 'drill', 'zap', state.games[FI.gameKey('weak')]?.plays ?? 0, [25, 50, 100])
    for (const mode of ['listen', 'dictation']) extend('listening', mode, 'headphones', mastered(mode), [1, 10, 30, 60, 100, 180])
    extend('culture', 'cities', 'globe', stops.filter(stop => stop.day && total >= stop.day).length, [1, 2, 3, 4, 5, 11, 17, 23, 29, 35])
    for (const days of [30, 90, 180]) {
      const n = Object.entries(state.unaided?.[days] ?? {}).filter(([id, s]) => courseIds.has(id) && s[1] === true).length
      extend('recall', 'memory' + days, 'clock', n, [1, 10, 50, 100, 300, 500])
    }
    const book = window.FI_LIBRARY
    const chapters = book?.id === 'kyoto' ? book.chapters.flatMap(c => c.texts) : []
    if (chapters.length === 9) {
      const finished = chapters.filter(t => state.library.read[t.id]).length
      list.push(badge('reading', 'kyoto', 'book', finished, 9))
      extend('reading', 'readerStars', 'star', FI.Study.readingStars(state), [3, 9, 18, 27])
    }
    for (const c of courses(state)) {
      const family = 'course' + c.level
      const steps = c.sample ? ['sample'] : ['explore', 'finish', 'consolidate']
      steps.forEach((step, i) => {
        const record = badge('course', family + 'At' + (i+1), 'medal', c.stage, i + 1)
        list.push({ ...record, family, label:family, step, level:c.level })
      })
    }
    return list
  }

  // A boolean records an achievement from an older backup without inventing a date.
  function award(state, date = true) {
    state.badgeDates ??= {}
    const fresh = badges(state).filter(b => b.earned && !b.date)
    for (const b of fresh) state.badgeDates[b.id] = date
    return fresh
  }

  function memory(state, now = Date.now()) {
    const series = name => FI.Store.reviewIntervals.map(days => {
      const samples = Object.entries(state[name]?.[days] ?? {}).filter(([id]) => courseIds.has(id))
      const correct = samples.filter(([, sample]) => sample[1] === true).length
      const total = samples.length
      return { days, correct, total, rate: total ? Math.round(correct * 100 / total) : null, cards: 0 }
    })
    const points = series('recall')
    const unaided = series('unaided')
    const dueIds = []
    let next = null, relearning = 0, longer = 0
    for (const [id, review] of Object.entries(state.reviews)) {
      if (!courseIds.has(id)) continue
      const due = Date.parse(review.dueAt)
      if (due <= now) dueIds.push(id)
      else if (due > now && (next === null || due < next)) next = due
      const point = points.find(p => p.days === Number(review.intervalDays))
      if (!point || review.relearning) { relearning++; continue }
      point.cards++
      if (point.days >= 7) longer++
    }
    return { points, unaided, longer, relearning, dueIds, next }
  }

  function unlockRank(state, gain) {
    if (!(gain > 0)) return null
    const { current, stars } = growth(state)
    return current.level > 1 && stars - gain < current.min ? current : null
  }

  FI.Progress = { unlockRank, courses, exam, ranks, growth, series, counts, badges, memory, categories, award, journey, stops }
})()
