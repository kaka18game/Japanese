/* The same local vector scene appears on the profile, in the passport and
   on the exported postcard. Each drawing is self-contained for offline use. */
(function () {
  const FI = window.FI
  const skies = [
    ['#88ccf1','#fff1d1','#66aecb'], ['#ffd3a0','#ffeccf','#67a7ae'],
    ['#91d4ee','#ffefc1','#539fc4'], ['#ffba97','#ffdfb6','#8889af'],
    ['#4679b3','#ffbfaf','#d7e8fa'], ['#091945','#256681','#bddcf5'],
  ]
  const pine = (x, y, scale, color) => `<path transform="translate(${x} ${y}) scale(${scale})" fill="${color}" d="M0 0l-11 28 6-2-12 22 9-3-15 22h46L8 45l9 3L5 26l6 2Z"/>`
  const ink = '#234560', cream = '#fff1ce', brick = '#b64e38', gold = '#ffbd52', ice = '#ecf9ff'
  const path = (d,fill=ink) => `<path fill="${fill}" d="${d}"/>`
  const line = (d,color=ink,width=3) => `<path fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" d="${d}"/>`
  const circle = (cx,cy,r,fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`
  const row = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('')

  function landmark(stop) {
    const tower = path('M342 134L359 82L366 30L373 82L390 134H382L366 98L350 134Z',brick)
      +line('M366 31V16M355 83h22M360 56h12',cream,4)+path('M351 75h30v10h-30Z')+path('M354 77h24v4h-24Z',gold)
      +row(4,i=>path(`M${282+31*i} 135v-${30+i%2*18}h28V135Z`,ink)+row(3,k=>path(`M${286+31*i+8*k} 111h4v12h-4Z`,gold)))
    const gate = path('M329 136L334 54H343L340 136ZM391 136L386 54H377L380 136ZM308 45Q360 54 412 45L408 58H312ZM315 73H405V80H315Z',brick)
      +path('M302 38Q360 49 418 38L412 48Q360 57 308 48ZM325 126h18v10h-18ZM377 126h18v10h-18Z')+path('M353 57h14v17h-14Z',gold)
    const peak=path('M239 134Q306 106 345 45H370Q408 105 470 134Z','#536f99')+path('M316 82L345 45H370L398 82L369 68L364 85L349 67L342 75L342 66Z',ice)
    const temple=line('M360 16v27',ink,3)+row(5,j=>{
      const w=23+5*j, y=34+19*j
      return path(`M${360-w/2} ${y}h${w}v24h-${w}Z`,brick)+path(`M${360-w} ${y+12}q${w*.65} -1 ${w} -14q${w*.35} 13 ${w} 14l-4 4h-${2*w-8}Z`)+path(`M351 ${y+16}h18v6h-18Z`,gold)
    })
    return [tower,temple,gate,peak,temple,tower][stop.scene]
  }

  function landscape(stop, key) {
    const i = stop.scene
    const [top, bottom, lake] = skies[i>=4 && i<=5 ? i : [0,1,2,3][stop.index%4]]
    const snow = i === 4 || i === 5
    const night = i === 5
    return `<svg xmlns="http://www.w3.org/2000/svg" class="trip-art" aria-hidden="true" viewBox="0 0 480 192" preserveAspectRatio="xMaxYMid slice">
      <defs><linearGradient id="sky-${key}" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
      <path fill="url(#sky-${key})" d="M0 0h480v145H0z"/>
      ${night ? `<g fill="none" stroke-linecap="round">${Array.from({length:22},(_,j)=>
        `<path stroke="${j<12?'#5ce9c6':'#a4afff'}" opacity="${.7-j*.026}" stroke-width="3" d="M80 ${100+j}Q245 ${-56+j*3} 345 ${51+j}T500 ${6+j*2}"/>`).join('')}</g>`
        : `<circle cx="${i===0?291:411}" cy="54" r="29" fill="#ffdf8d"/><path d="M231 43q6-8 18-7c6-17 30-15 34-1q13-2 17 8m97-20q8-7 14-6 10-15 23 0 9-1 11 6" fill="#fff" opacity=".65"/>`}
      <path d="M0 109Q110 61 224 97T385 95T480 87V142H0Z" fill="${snow?'#7198b2':'#76acbd'}"/>
      <g opacity=".7">${row(24,j=>pine(j*12,90+(j*17+stop.index)%20,.45,'#397a8c'))}</g>
      <path d="M0 131Q99 86 238 109T395 109T480 96V144H0Z" fill="#397a8c"/>
      <path d="M0 133H480V192H0Z" fill="${lake}"/>
      <path d="M246 140h63m57 20h71m-182 8h54m23 10h59m-2-33h37m-107 3h27" stroke="#efffff" opacity=".68" stroke-width="3" stroke-linecap="round"/>
      <g opacity=".14" transform="translate(0 275) scale(1 -1)">${landmark(stop)}</g>
      ${pine(261,91,.65,'#296780')}${pine(446,65,1.04,'#265a71')}${landmark(stop)}
      <path d="M360 192q70-36 120-38v38Z" fill="#214761"/>
      ${pine(438,101,1.18,'#23546b')}${pine(469,42,2.1,'#143e56')}
      ${snow ? Array.from({length:32},(_,j)=>`<circle cx="${(j*73)%474}" cy="${(j*19)%121}" r="${1+j%2*.65}" fill="#fff" opacity=".78"/>`).join('') : ''}
    </svg>`
  }

  async function sceneImage(stop) {
    const picture = new Image()
    const loaded = new Promise((resolve,reject) => { picture.onload = resolve; picture.onerror = reject })
    picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(landscape(stop, 'post').replace('<svg ', '<svg width="1440" height="576" '))
    await loaded
    return picture
  }

  async function postcard(stop, date, label, portrait = false) {
    const picture = await sceneImage(stop)
    const canvas = document.createElement('canvas')
    canvas.width = portrait ? 1080 : 1440
    canvas.height = portrait ? 1440 : 960
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#faf7ed'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    // Keep landmarks at the right edge when cropping to a narrower print.
    if (portrait) ctx.drawImage(picture,720,0,720,576,0,0,1080,864)
    else ctx.drawImage(picture,0,0,1440,576)
    const top = portrait ? 864 : 576
    const right = canvas.width - 68
    ctx.fillStyle = '#126b67'
    ctx.font = 'bold 32px system-ui'
    ctx.fillText('日本の旅    /    '+label,65,top+75)
    ctx.fillStyle = '#173651'
    ctx.font = 'bold 88px system-ui'
    ctx.fillText(stop.name,60,top+185,right-300)
    ctx.font = '44px system-ui'
    ctx.fillText(stop.greeting,65,top+260,right-270)
    ctx.fillStyle = '#126b67'
    ctx.font = '32px system-ui'
    ctx.fillText('日语岛',65,canvas.height-48)
    ctx.textAlign = 'right'
    ctx.fillText(date,right,canvas.height-48)
    ctx.translate(right-94,top+155)
    ctx.rotate(-0.17)
    ctx.strokeStyle = '#126b67'
    ctx.lineWidth = 4
    for (const radius of [90,99]) {
      ctx.beginPath()
      ctx.arc(0,0,radius,0,Math.PI*2)
      ctx.stroke()
    }
    ctx.textAlign = 'center'
    ctx.font = 'bold 30px system-ui'
    ctx.fillText('日本',0,-20)
    ctx.font = 'bold 59px system-ui'
    ctx.fillText(String(stop.index+1).padStart(2,'0'),0,45)
    const a = document.createElement('a')
    a.download = '日语岛-' + stop.name + (portrait ? '-portrait' : '') + '.png'
    a.href = canvas.toDataURL('image/png')
    document.body.append(a)
    a.click()
    a.remove()
  }

  // Each city has one short story, three expressions and five vocabulary entries.
  const stories = {}, questions = []
  for (const stop of FI.Progress.stops) {
    const {name,zh,index} = stop
    const chapter = window.FI_LIBRARY.chapters[index % 9]
    const start = Math.floor(index / 9) * 3
    const terms = chapter.vocab.slice(start,start+5).map(e=>[e.fi,e.zh,e.en])
    const place=stop.landmark, cn=place, en=place
    stories[name]=[
      [`今日は${name}に着きました。これから${place}に行きます。`,`今天到了${zh}，接下来去${cn}。`,`I arrived in ${name} today. I am heading to ${en}.`],
      [place+'はどこですか。',cn+'在哪里？','Where is '+en+'?'],
      ['歩いて行けますか。','能走路去吗？','Can I walk there?'],
      ['地図を見せてください。','请给我看看地图。','Please show me the map.'],
      ...terms]
    questions.push(['接下来去哪里？','Where am I going next?',place,'学校','病院'])
  }

  FI.journeyView = function ({ th, uiLang, header }) {
    const city = stop => uiLang() === 'zh' ? stop.zh : stop.name
    const label = stop => th('journey.stop', { n: stop.index + 1 })
    const stamp = s => `<span class="trip-stamp" aria-hidden="true">
      <svg class="ico" viewBox="255 19 188 138" style="width:34px;height:25px;stroke:none;filter:grayscale(1)">${landmark(s)}</svg>
      <b>JP · ${String(s.index+1).padStart(2,'0')}</b></span>`
    function hero(trip) {
      const { current, total, next, remaining, percent } = trip
      return `<button class="trip-open" data-act="journey">
        <span class="trip-poster${current.scene === 5 ? ' night' : ''}">${landscape(current, 'me')}
          <span class="trip-place"><small>${th('journey.title')} · ${current.index+1}/${FI.Progress.stops.length}</small>
            <b>${city(current)}${FI.icon('right')}</b>
            ${uiLang() === 'zh' ? `<span lang="ja">${current.name}</span>` : ''}
          </span>
        </span>
        <span class="trip-goal"><span>${th('profile.total',{n:total})}</span>
          <b>${next ? th(remaining === 1 ? 'journey.one' : 'journey.next',{n:remaining,city:city(next)}) : th('journey.done')}</b>
        </span><span class="level-track"><i style="width:${percent}%"></i></span></button>`
    }

    const points = FI.Progress.stops.map(stop=>stop.point)
    function season() {
      const month = Number(new Intl.DateTimeFormat('en', {month:'numeric', timeZone:'Asia/Tokyo'}).format(new Date()))
      return ['winter','spring','summer','autumn'][Math.floor(month%12/3)]
    }
    function route(trip, chapter) {
      const first = chapter * 6
      const line = points.slice(first, first+6)
      const count = Math.max(0, Math.min(6, trip.current.index-first+1))
      const done = line.slice(0,count)
      if (count === 6 && trip.current.chapter === chapter && trip.next) line.push(points[trip.next.index])
      if (count > 0 && count < line.length) {
        const point = line[count-1].map((v,j) => v + (line[count][j]-v)*trip.percent/100)
        done.push(point)
      }
      const xs = line.map(p => p[0]), ys = line.map(p => p[1])
      const left = Math.min(...xs), top = Math.min(...ys)
      const width = Math.max(...xs)-left, height = Math.max(...ys)-top
      const w = Math.max(72, width+24, (height+44)*212/330)
      const h = w*330/212
      const box = [left+(width-w)/2,top+(height-h)/2-7,w,h].join(' ')
      const train = chapter === trip.current.chapter && trip.next
      const [x,y] = done.at(-1) || [0,0]
      const [a,b] = line[count-1] || [x,y]
      return `<div class="trip-zoom">
        <svg class="trip-map ${season()}" viewBox="0 0 212 330" data-closeup="${box}" tabindex="0" role="img" aria-label="${th('journey.nav')}">
        <path d="M73.7,156.7 73.2,157.3 72.4,157.1 71.9,156.3 72.1,155.3 73,154.6 73.8,156.1ZM123.4,130.8 122.5,130.9 122.9,129.7 123.2,128.5 122.5,128.1 122.5,126.7 123.1,125.4 124.6,123.3 125.1,123.9 124.6,126 124.5,126.8 125.8,127 125,129.5 123.4,130.8ZM89.3,187.4 88.2,188.8 87.3,188.7 86.8,188 86.7,187.3 87.6,186.1 88.3,184.4 89,183.7 89.6,183.3 89.1,185.6 89.3,187.4ZM46.2,251.8 45.1,252.1 43.9,249.8 45,248.6 46.4,249.8 46.2,251.8ZM49.6,249.6 48.7,249.8 48.7,248.9 49.4,246.8 49.5,245.3 50.1,243.3 50.6,242.7 50.6,245.7 49.9,247.5 49.6,249.6ZM40.8,220.3 40,220.9 39.6,220.1 40.2,219.3 39.8,218.5 40.2,216.5 40.1,215.7 41.7,215.3 42,216.1 42,218.6 40.8,220.3ZM32.8,190 32.1,190.7 31.9,189.7 32.1,186.9 33.4,187.4 33.4,188.3 32.8,190ZM33.9,186.3 33.7,187.1 33,186.6 33.3,183.6 33.2,182.7 34.5,181 34.7,182.2 34.8,183.4 33.8,185.3 33.9,186.3ZM26.7,211.5 27.6,211.6 28.4,211.8 28.8,212.9 28.9,213.6 28.2,213.7 27.5,214.6 26.6,213.9 26.7,211.5ZM43.8,217.2 42.9,217.3 42.4,216.6 43.7,215.6 44.6,215.7 44.2,216.7ZM150.7,10.7 150.3,11.7 149.8,10.2 149.7,8.6 150.6,8.8 150.7,9.6 150.7,10.7ZM153,14.1 152.3,14.2 151.5,13.5 151.4,12.7 151.9,12 153.1,13.1 153,14.1ZM134.8,62.7 134.1,61.4 135,60.4 135.1,62.5ZM83.5,184.3 82.5,185.2 82.4,184.5 81.8,183.7 83.3,183.5 83.5,184.3ZM134.6,180.4 134.5,181.1 133.7,180.5 133.7,179.6 134.6,180.4ZM30.8,210.6 30.2,209.3 30.3,208.5 31.1,205.9 31.2,206.9 31.5,207.9 31.5,208.9 30.8,210.6ZM34.9,204.4 34.2,205.2 34.2,204.3 34.6,202.7 35.4,202.3 35.1,203.5 34.9,204.4ZM38,196 37.3,196.7 36.7,196.2 37,194.7 37.8,194.7 38,196ZM65.8,190.2 65.5,190.8 64.6,190.6 65,190 65.4,189.2 65.6,190ZM62.7,192.9 63.1,193.5 64.3,193.2 64.1,193.9 63.6,194.4 62.7,194.1 62,193.2 62.7,192.9ZM37.2,229.5 37.1,228.5 37.9,227.4 37.9,228.1 37.2,229.5ZM161.9,310.1 161.1,308.5 162,309.6ZM178.2,30.1 179.5,30.2 181,30.4 184.8,32.8 186,33.1 187.2,33.2 188,33 188.7,32.3 191,29.3 193.4,26.7 193.7,27.5 193.5,28.3 192.5,30.8 191.3,34.1 191,35.8 191.4,37.4 192.1,38.7 192.7,40.6 193.4,43.2 194.4,43.5 195.8,42.8 196.7,41.8 197.5,41.7 198.3,41.8 197.3,42.5 196.2,43.3 195.4,44.9 194,45.1 192.3,45.8 191.3,46.6 190.3,47.5 189.2,48 188.1,48.1 186.3,48.8 185.2,48.9 183,48.2 182,48.4 179.7,49.9 177.6,52 175.8,54.4 174.3,57.3 173.7,58.8 173.3,60.5 173.3,61.6 173.1,62.7 172.8,63.4 172.4,64 171.1,63.6 169.1,62.1 165.1,59.9 160.9,56.5 158.5,54.7 154.1,55.2 149.9,58.5 147.9,56 147.1,55.1 146.2,54.9 145.5,54.9 144.8,55 143.9,56.2 143.5,57 143.2,58 143.2,58.7 144.2,60.8 145.3,61.9 146.8,62 149.1,64.4 151.1,66.4 151.5,67.1 150.8,67.8 150,68.2 149.1,68.1 148.2,67.8 146.6,67 145.9,67.7 144.9,69.2 144.3,70.9 143.8,71.7 142.7,72.7 141.5,73.2 140.4,72.4 140.1,71.7 140,70.8 140.2,68.9 140.8,67.1 141.1,65.4 140.6,62.9 139,61 138.4,59.6 138.2,57.8 138.3,56.8 138.6,54.7 138.9,53.6 140.2,53 141.1,52.3 142.2,51.3 143.3,50.1 144.3,48.7 144.9,47.2 144,45.3 143.8,44.2 143.9,43.1 144.9,42.6 145.8,43 147.8,44.6 149.5,44.8 151.4,45.1 152.5,45 153.7,43.5 154.1,41.9 154,39.8 154,37.7 154.5,36 156,33.3 156.4,31.7 156.6,27.8 157.2,26.1 157.6,24.3 157.8,20.5 157.2,16.9 156.6,15.2 155.8,13.5 155.9,11.9 156.5,10.4 156.7,9.6 157.8,9.3 158.8,8.3 159.4,7.8 160.2,9 161.7,10.8 164.2,14 167,18.9 168.8,21.3 170.8,23.4 172.9,25.7 175.1,27.6 176.5,28.5 177.6,29.9ZM51.7,198.4 53.1,198.8 54.2,198.6 55,198 55.8,197.6 57,198.4 57.2,199.1 57.1,200 56.2,201.7 55.4,203.6 57.2,204 59,203.9 58.5,205.1 58.5,206.1 59,206.6 59.5,207.2 59.1,208.4 60.1,209.3 59.8,210.5 57.3,214.5 56.6,216.5 56.1,218.8 55.6,220.4 55.3,222.1 55.1,224 54.6,225.9 54.8,227.5 54.6,229.3 53.4,233.5 52.5,233.4 51.4,232.9 50.7,233 50.4,234 51,235.9 49,238.2 46.9,239.8 46.8,239.1 47.4,238 47.9,235.7 47.7,233.9 47.1,231.6 47,230.8 47.8,230.3 48,229.3 47.1,228.5 46.1,229.4 45.6,231 45.3,232.6 45.4,233.6 45.7,234.4 46.4,235.7 46.2,236.5 43.1,235.7 42,235.3 41.5,233.5 42.6,233 43.1,232.2 43.2,230.4 42.7,228.9 42.2,228.3 41.9,227.7 42.1,226.4 42,224.8 41.9,222.5 43.2,221.7 43.9,220.5 44.6,219.1 45.6,216.7 46.4,214.1 45.6,214 45,213.5 45.7,212.3 45.5,210.7 44.4,208.8 43.8,206.5 42.9,205.5 41.8,205.7 41.3,206.3 41.7,207.8 41.7,209.1 41.8,210.4 42.8,210.1 43.5,211 43.6,211.9 43.4,212.8 42.5,213.2 41.9,212.7 41.5,212 40.5,211.7 39.5,212.5 38.5,214.1 37.7,214.9 38.1,213.7 38.3,212.4 37.9,211.5 36.9,210 36.7,209.1 36.6,208.1 36.8,207 37.8,208.2 38.3,209.7 39,210.4 39.9,210.4 39.2,208.2 38,206.7 36.7,205 35.8,204.2 36.1,202.5 37,202.2 38.4,202.9 38.6,202 38.3,201 39.2,200.3 40.7,199.7 41.3,198.7 42.8,198.4 43.7,197.8 44.4,196.3 44.6,195.4 44.8,194.6 46.7,193.4 48.4,193.3 49.5,194 50.1,195.6 50.6,197.2 51.7,198.4ZM83.6,187.9 85,188.6 86.4,188.4 86.4,191.3 86.6,192.3 87,193.2 86.7,194.4 87.4,194.9 85.5,196.3 83.8,198.3 83.1,199.6 82.4,201 82.1,202.4 81.8,204 81.2,203.4 79.6,200.8 78.5,200.1 76.9,199.7 72.9,202.2 72.4,204 71.5,206.7 71,207.5 70.2,208.3 69.8,210.5 68.7,211.9 68,212 66.9,211.6 67.1,209.6 66,209.3 65,209.3 64.9,207.9 64.3,207 64.8,206 64.8,205.1 65.2,203.9 64.5,203.1 64.1,201.1 62.8,201.3 60.9,202.6 61.1,201.7 62.9,200.5 63.7,199.8 65.4,197.9 66.4,197 67,195.3 67.2,194.4 67.5,193.5 67.8,192.1 68.4,191.7 69.4,190.5 70.5,192 71.3,193.2 73,192.5 74.7,192.4 75.8,191.7 76.3,190.9 76.4,189.8 76,188.1 77.1,188.2 78.3,187.1 79.5,186.4 80.8,186.3 82.2,186.9 83.6,187.9ZM152.3,74 154.6,73.5 154.2,76 154,78.5 154.1,82.6 154.3,84.4 154.6,86.2 155.4,87.5 156.5,88.4 158,91.3 158.8,94.9 159.4,96.7 159.8,98.5 159.9,99.3 159.9,100.2 159.8,101.3 159.9,102.2 159.8,105.1 159.1,108.5 159,110.2 158.4,110.6 158.1,111.4 157.4,112 156.6,112.4 156.4,113.3 156.2,114.2 155.8,114.9 155.5,115.8 155.2,117.9 155.1,120 154.7,121.5 153.7,121.9 152.5,121.9 151.1,122.6 149.6,125.6 149.3,127.2 149.3,128.8 149.6,130.8 150,132.8 150.4,136.5 150,142.2 149.7,144 149,145.2 148.4,145.8 147.9,146.5 147.3,148.3 146.3,152 146.2,152.9 146.2,153.8 145.9,155.1 145.7,156.3 145.9,157.7 146.2,159.1 147.6,162.5 148.1,163.5 148.7,164.4 146.4,165.4 144.6,167.8 144.1,169.7 144.2,171.7 143.9,172.5 143.5,173.1 141.6,174.5 140.6,175.4 139.6,176.8 139.2,177.6 138.4,177.4 138,176.7 138.4,175.8 138.3,174.8 138.5,172.3 138.3,171.3 139.1,170.5 139.4,169.2 140.3,168.2 140.9,167.4 141,166.6 140.4,165.9 139.9,165.3 139.1,165.3 138.3,165.5 137.9,166.2 137.7,167.2 137.7,168.1 136.5,169.5 136.7,170.9 137,171.6 137.3,172.5 136.8,173.6 135.6,172.1 134.7,171.2 133.6,171.2 132.5,171.6 131.6,172.6 131.3,173.5 131.2,174.4 131.2,176.7 130.9,178.6 130.2,180.2 129.8,180.8 129,181.9 128,181.6 127.6,180.8 128,178 128,176.4 129,175.6 128.2,174.5 127.2,174 125.8,174.6 125.4,175.3 125.1,176.2 124.3,177.4 123.5,178.4 122.5,180.3 121.9,182.5 119.8,181.7 118.6,181.6 117.5,181.6 115.4,181.4 113.2,181.8 110.6,182.7 112.9,180.7 112.8,179.6 111,179.9 110.3,179.7 110.1,179 109.3,179 109.4,180.5 108.7,180.3 108.8,179.1 108.6,177.4 108.5,176.3 109,175.4 108,175.2 107.4,175.6 106.9,176.3 105.8,179.4 105.3,181.1 106.2,182.6 108.4,184.6 108.8,185.9 108.5,186.8 107.9,187.2 105.4,187.9 103.3,189.2 102.7,190.5 100.7,195.5 99.2,199 97,200.2 94.5,199.1 93.9,197.9 93.5,196.4 92.6,195.1 91.8,193.6 91.3,191.9 91.4,189.1 91,187.4 92.7,185.9 93.1,185.3 93.8,184 94.1,183.2 94.2,182.1 93.6,181.5 92,181.6 90.4,181.9 89.3,181.4 87.8,180 85.8,179.7 84.7,179.9 83.6,180.4 82.5,180.6 80.7,182.5 79.7,183.6 78.8,184.1 76.8,184.2 75.8,184.6 74.7,185.1 73.4,185.8 72.1,186.5 71.4,187.2 70.2,186.7 67.7,187.9 66.6,188.1 65.3,187.4 64.2,186.3 63.1,186.8 62.4,188.4 62,191.5 61.6,192.9 61.5,194.6 57.6,191.3 54.8,191.7 54.1,191.9 53.2,192.6 52.3,192.8 51.5,192.4 50.7,191.7 50,191.9 49.2,192.4 48.9,187.8 49.5,186.4 50,185.7 51.3,185.5 52.6,185.7 53.5,185.4 54.3,184.5 55.2,183.2 56.1,182.2 57.3,181.3 58.6,180.4 59.6,179 60.6,177.6 61.6,176.5 62.6,175.6 64.1,173.5 66.2,171.1 67,169.3 67.5,168.8 69.2,167.8 71.6,167.1 72.7,167.1 73.8,168.7 74.9,168 76.2,167.8 77.4,168.1 78.6,168.1 79.8,167.9 82.1,167.4 83.4,166.8 84.6,166 88.8,165.4 91.7,164 92.7,164.5 92.7,165.4 92.3,166.5 92.7,167.2 93.3,167.6 96,167.7 96.8,168 98,167.2 99,166.3 100.2,165.1 101,163.7 100.2,162 100.1,160.2 100.7,158.1 101.6,156.4 102.6,155.4 103.6,154.2 105.6,150.8 107,148.1 107.5,144.8 107.2,140.8 108.4,137.9 109.6,137.4 112,136 113.2,135.6 113.4,137 111.5,139.5 110.5,140.5 109.8,140.8 109.2,141.2 109,142.1 109.9,143.6 110.2,144.6 110.1,145.7 110.2,146.6 111.2,147.6 112.5,147.9 113.4,147.7 114.8,145.2 119.1,143 121.1,141.6 122.2,141.2 123.2,140.5 125.5,137.7 126.3,136.4 127.1,135 127.7,133.4 128.2,131.6 128.9,130.5 132.5,127.9 133.6,126.4 134,125.7 134.5,123.7 134.8,121.6 135.2,120 135.8,118.4 136.6,116.8 137.5,115.4 138,113.9 138.8,110.3 139.1,108.3 139.4,107.6 139.8,107 140.1,106.3 140.4,105.4 140.5,104.6 140.6,102 140.5,100 139.9,98.3 138.9,97.8 138.1,98 137.4,97.3 138.3,96.5 139.1,95.7 139.7,93.8 140.1,91.8 140.1,91 139.6,89.4 139.2,87.5 139.2,86.4 139.7,85.2 140.3,84.3 141.5,84 142.5,83.1 143.3,80.8 143.4,79.9 143.2,77.4 143.4,76.7 144.4,76.6 145.6,76.6 146.3,76.9 146.8,81.7 147.5,82.7 148.5,82 148.8,81.1 151.2,81.9 151.8,81.2 152.3,80.2 152.6,78.4 152.4,76.7 152,76.1 151.2,76.7 148,77.8 148,75.9 148.6,73.2 148.9,72.3 150.5,72.4 152.3,74ZM-17.1,343.7 -17.7,346.3 -18.6,346.4 -19.2,345 -18.3,344.8 -17,342.6 -17.1,343.7ZM-21.1,347.5 -22.5,347.5 -23.2,347.4 -22.5,346.4 -22.5,345.7 -20.7,346.2 -21.1,347.5ZM-5.6,340.1 -6.4,340.5 -7.3,340.3 -7.2,338 -6.7,339.1 -6,339.6ZM22.6,309.6 21.6,310.3 21.3,311.2 20.4,311.5 19.5,312.7 18.7,312.9 18.7,313.9 19,314.8 17.9,315.9 17.9,316.7 18,317.6 17.3,318.4 16.5,318.5 16.5,317.5 16.5,316.8 17.3,315.1 17.3,313.1 18,312.8 19.3,311.1 18.9,309.9 18.9,309.2 19.9,309.1 20.5,309.7 21.2,308.6 22.2,307.2 22.5,305.9 23.3,307 23.1,308.5 22.6,309.6ZM30,292.5 29,292.4 28.8,290.5 29.1,289.6 29.9,291 30.2,291.7 30,292.5ZM34.5,284.7 33.7,286 32.7,284.8 31.6,284 32.5,283.5 33.2,282.2 34.6,281.7 35.6,281.1 36,280.4 36.9,279.7 37.1,280.5 36.4,281.4 35.7,282.2 35.1,283.2 34.4,283.9 34.5,284.7ZM33.2,286.3 32.3,286.4 31.9,284.9 32.6,285.2 33.2,286.3ZM138.4,207.1 137.8,206.7 137.8,206 138.7,206.5Z" fill="#f6f3df" stroke="#76a898" stroke-width=".65" stroke-linejoin="round"/>
        <text x="12" y="26" font-size="12" fill="#315a61">${th('journey.'+season())}</text>
        <polyline points="${line.join(' ')}" stroke="#768d89" fill="none" stroke-width="2" stroke-dasharray="3 4"/>
        ${done.length>1 ? `<polyline points="${done.join(' ')}" stroke="#11715f" fill="none" stroke-width="3"/>` : ''}
        ${line.map(([x,y],j) => `<circle class="${first+j===trip.current.index ? 'trip-here' : ''}" cx="${x}" cy="${y}" r="3.4" fill="${j<count?'#11715f':'#899994'}" stroke="white"/>`).join('')}
        ${train ? `<g data-x="${x}" data-y="${y}" transform="translate(${x} ${y})">
          <g class="trip-car" style="--from-x:${a-x}px;--from-y:${b-y}px">
            <path d="M0 0V-6" stroke="#a44922" stroke-width="2"/>
            <rect x="-10" y="-26" width="20" height="21" rx="6" fill="#bb4825" stroke="white" stroke-width="1.5"/>
            <rect x="-7" y="-22" width="14" height="8" rx="2" fill="#eaf9fa"/>
            <circle cx="-5" cy="-10" r="2" fill="#ffdf7d"/><circle cx="5" cy="-10" r="2" fill="#ffdf7d"/>
          </g></g>` : ''}
      </svg>
      <div class="trip-tools"><button aria-label="${th('journey.minus')}" data-scale="0.7">−</button>
        <button aria-label="${th('journey.plus')}" data-scale="1.45">+</button></div>
      <button data-modal="trip-zoom" aria-pressed="false">${th('journey.zoom')}</button></div>`
    }

    function bindMap(root) {
      const svg = root.querySelector('.trip-map')
      if (!svg) return
      const button = root.querySelector('[data-modal="trip-zoom"]')
      const box = () => svg.getAttribute('viewBox').split(' ').map(Number)
      const pointers = new Map()
      function set(view) {
        svg.setAttribute('viewBox',view)
        const zoomed = box()[2] < 212
        button.setAttribute('aria-pressed', String(zoomed))
        button.textContent = th(zoomed ? 'journey.overview' : 'journey.zoom')
        if (car) car.setAttribute('transform',`translate(${car.dataset.x} ${car.dataset.y}) scale(${box()[2]/212})`)
      }
      const car = svg.querySelector('.trip-car')?.parentNode
      function move(scale, dx=0, dy=0, fx=.5, fy=.5) {
        const [x,y,w,h] = box()
        const width = Math.max(26.5, Math.min(212,w/scale)), height = width*330/212
        const clamp = (v,n) => Math.min(n, Math.max(0,v))
        set([clamp(x+(w-width)*fx+dx*w,212-width),clamp(y+(h-height)*fy+dy*h,330-height),width,height].join(' '))
      }
      button.onclick = () => set(box()[2] < 212 ? '0 0 212 330' : svg.dataset.closeup)
      root.querySelectorAll('[data-scale]').forEach(el => el.onclick = () => move(Number(el.dataset.scale)))
      svg.onkeydown = e => {
        const step = {ArrowLeft:[1,-.12],ArrowRight:[1,.12],ArrowUp:[1,0,-.12],ArrowDown:[1,0,.12],'+':[1.4],'=':[1.4],'-':[.7]}[e.key]
        if (step) { e.preventDefault(); e.stopPropagation(); move(...step) }
      }
      svg.addEventListener('wheel',e=>{
        if (e.ctrlKey || e.metaKey) return
        e.preventDefault()
        const r=svg.getBoundingClientRect()
        move(Math.exp(-e.deltaY*.002),0,0,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
      },{passive:false})
      function gesture() {
        const [p,q=p] = pointers.values()
        return [(p.x+q.x)/2,(p.y+q.y)/2,Math.max(1,Math.hypot(p.x-q.x,p.y-q.y))]
      }
      svg.onpointerdown = e => {
        if (e.button !== 0 || pointers.size >= 2) return
        svg.setPointerCapture(e.pointerId)
        pointers.set(e.pointerId,e)
      }
      svg.onpointermove = e => {
        if (!pointers.has(e.pointerId)) return
        const [x,y,d] = gesture()
        pointers.set(e.pointerId,e)
        const [u,v,s] = gesture(), r = svg.getBoundingClientRect()
        move(s/d,(x-u)/r.width,(y-v)/r.height,(u-r.left)/r.width,(v-r.top)/r.height)
      }
      svg.onpointerup = svg.onpointercancel = svg.onlostpointercapture = e => pointers.delete(e.pointerId)
    }

    function stopsOf(i) { return FI.Progress.stops.slice(i*6,i*6+6) }
    function medal(i) {
      const north = i===5
      return `<svg class="trip-medal" aria-hidden="true" viewBox="0 0 64 74">
        ${path('M12 42h40l7 31-14-7-7 7-6-20-7 20-7-7-14 7Z',north?'#35519b':'#158575')}
        ${circle(32,30,29,'#aa6920')+circle(32,29,28,'#ffd478')+circle(32,29,23,north?'#244166':'#186461')}
        ${north ? path('M12 37l13-19 7 9 7-12 13 22Z',cream)+path('M32 9l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z',gold) :
          path('M29 13v22H14Zm5 4 14 18H34Z',cream)+path('M12 38h40l-9 5H20Z',gold)}
        </svg>`
    }
    function rewards(trip,p) {
      const books = [365,730].filter(n=>trip.total>=n)
      const actions = ['', 'lakeCard', 'aurora', 'coast', 'ruska', 'arcticFrame']
      return `<details class="trip-rewards"><summary>${th('journey.rewards')} · ${trip.chapters}/6</summary>
        ${actions.map((action,i)=>{
          const end = stopsOf(i)[5]
          const earned = i < trip.chapters
          const on = action && (p[action] === true || p.theme === action)
          return `<section class="${earned?'earned':''}">
            <div>${earned ? (i===0 || i===5 ? medal(i) : stamp(end)) : ''}<span><b>${th('journey.book'+i)}</b>
            <small>${earned ? th('journey.get') : th('journey.days',{n:end.day})} · ${th('journey.reward'+i)}</small></span></div>
            ${earned ? `<div class="trip-actions">
            ${action && i!==2 ? `<button class="btn sm" data-modal="trip-reward" data-chapter="${i}" aria-pressed="${!!on}">${th(i===5?'journey.frame':'journey.reward'+i)}${on?' ✓':''}</button>` : ''}
            <button class="btn sm" data-modal="trip-poster" data-chapter="${i}">${FI.icon('download')}${th('journey.poster')}</button></div>` : ''}
          </section>`
        }).join('')}
        ${books.length ? `<p class="tip">${th('journey.albumNote')}</p>` : ''}
        ${books.map(n=>`<button class="btn sm" data-modal="trip-album" data-days="${n}">${th('journey.album',{n})}</button>`).join('')}
      </details>`
    }

    async function poster(trip,i) {
      if (!Number.isInteger(i) || i<0 || i>=trip.chapters) throw Error('Chapter unavailable')
      const canvas = document.createElement('canvas')
      canvas.width = 1440
      canvas.height = 1920
      const ctx = canvas.getContext('2d')
      const places = stopsOf(i)
      const images = await Promise.all(places.map(sceneImage))
      ctx.fillStyle = '#fcf6e8'
      ctx.fillRect(0,0,1440,1920)
      ctx.fillStyle = '#206b60'
      ctx.font = 'bold 34px system-ui'
      ctx.fillText('日本の旅    /    0'+(i+1),68,98)
      ctx.font = 'bold 84px system-ui'
      ctx.fillStyle = ink
      ctx.fillText(th('journey.book'+i),64,205,1300)
      places.forEach((s,j)=>{
        const x = 66 + j%2*666, y = 284 + Math.floor(j/2)*490
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(x,y,640,460)
        ctx.drawImage(images[j],420,0,1020,576,x+12,y+12,616,342)
        ctx.font = 'bold 38px system-ui'
        ctx.fillStyle = ink
        ctx.fillText(s.name,x+24,y+421,335)
        ctx.textAlign = 'right'
        ctx.font = '30px system-ui'
        ctx.fillText(trip.days[s.day-1] || th('journey.first'),x+612,y+420)
        ctx.textAlign = 'left'
      })
      ctx.font = 'bold 40px system-ui'
      ctx.fillText('日语岛',68,1835)
      ctx.textAlign = 'right'
      ctx.fillText(th('profile.total',{n:places[5].day}),1370,1835)
      const a = document.createElement('a')
      a.download = 'nihongo-trip-0'+(i+1)+'.png'
      a.href = canvas.toDataURL('image/png')
      a.click()
    }

    // Portable, script-free album. Only canonical dates and bundled editorial text are included.
    function album(trip,n) {
      if (![365,730].includes(n) || n>trip.total) throw Error('Album unavailable')
      const title = th('journey.albumTitle',{n})
      const pages = FI.Progress.stops.filter(s=>s.day<=n)
      return `<!doctype html><html lang="${uiLang()}"><meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
        <style>
        *{box-sizing:border-box}body{font:16px/1.6 system-ui;background:#e5efe8;color:#163839;margin:0}
        main{max-width:850px;margin:auto}header,article{padding:5%;background:#fffaf0;margin:18px 0;border-radius:16px}
        h1,h2,p{margin:0 0 .5em}h1{font-size:clamp(27px,6vw,52px)}
        small{color:#166154;font-weight:700}svg{display:block;width:100%;margin:0 0 10px;border-radius:12px}
        article{break-inside:avoid}section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
        @media(max-width:600px){section{display:block}}
        @media print{@page{margin:10mm}body{background:white;font-size:10pt}header{break-after:page;padding:30% 5%}
        section{display:grid;break-before:page;gap:6mm}article{margin:0;padding:2%}svg{height:30mm}h2{font-size:14pt}}
        </style><main><header><small>日语岛 · 日本の旅</small><h1>${title}</h1>
        <p>${trip.days[0]} — ${trip.days[n-1]}</p>
        ${pages.filter(s=>s.index%6===5).map(s=>`<p>${th('journey.book'+s.chapter)} · ${trip.days[s.day-1]}</p>`).join('')}</header>
        ${Array.from({length:pages.length/6},(_,i)=>`<section>${stopsOf(i).map(s=>{
          const entry = stories[s.name][0]
          return `<article><small>${th('journey.book'+i)} · ${trip.days[s.day-1] || th('journey.first')}</small>
          <h2>${s.name}</h2>${landscape(s,'album'+s.index)}
          <p lang="ja">${entry[0]}</p><p>${entry[uiLang()==='zh'?1:2]}</p></article>`
        }).join('')}</section>`).join('')}</main></html>`
    }

    function saveAlbum(trip,n) {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([album(trip,n)],{type:'text/html;charset=utf-8'}))
      a.download = 'nihongo-trip-'+n+'.html'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    }

    function passport(trip, selected = trip.current, tab = 'map', chapter = selected.chapter, p = {}) {
      const date = s => trip.days[s.day-1] ?? ''
      const button = s => `<button data-modal="trip-visit" data-index="${s.index}" aria-pressed="${s===selected}" ${s.day>trip.total?'disabled':''}>
        ${s.day>trip.total ? `<span class="trip-stamp pending" aria-hidden="true">${String(s.index+1).padStart(2,'0')}</span>` : stamp(s)}<span><b>${s.name}</b>${s===trip.current ? `<em>${th('journey.current')}</em>` : ''}
        <small>${date(s) || (s.day ? th('journey.days',{n:s.day}) : th('journey.first'))}</small></span></button>`
      const sections = Array.from({length:6}, (_,i) => i)
      return `${header('journey.title')}
        <div class="trip-tabs" data-view="${tab}" data-selected="${selected.index}" data-chapter="${chapter}">
          ${['map','passport'].map(v => `<button data-modal="trip-${v}" aria-pressed="${v===tab}">${th('journey.'+v)}</button>`).join('')}
        </div>
        <div class="trip-card">
          ${landscape(selected,'pass')}
          <div class="trip-greeting">
            <div><b lang="ja">${selected.greeting}</b><small>${th('journey.welcome',{city:city(selected)})} · ${date(selected) || th('journey.first')}</small></div>
            <button class="btn only-ico" data-modal="trip-say" data-index="${selected.index}" aria-label="${th('audio.word',{text:selected.greeting})}">${FI.icon('speaker')}</button>
          </div>
          ${culture(selected)}
          <div class="trip-actions">${['save','portrait'].map(action=>`<button class="btn sm" data-modal="trip-${action}" data-index="${selected.index}">${FI.icon('download')}${th('journey.'+action)}</button>`).join('')}
          ${trip.aurora ? `<button class="btn sm primary" data-modal="trip-theme">${FI.icon('sparkles')}${th('journey.aurora')}</button>` : ''}</div>
        </div>
        ${rewards(trip,p)}
        <div class="trip-caption"><strong>${th('journey.route',{n:trip.current.index+1})}</strong>
          <small>${trip.next ? th(trip.remaining===1?'journey.one':'journey.next',{n:trip.remaining,city:city(trip.next)}) : th('journey.done')}</small></div>
        ${tab === 'map' ? `<select class="trip-chapter" aria-label="${th('journey.map')}">${sections.map(i => `<option value="${i}" ${i===chapter?'selected':''}>${th('journey.chapter',{n:i+1})} · ${th('journey.book'+i)}</option>`).join('')}</select>
          <div class="trip-route">${route(trip,chapter)}<div class="trip-stops">${FI.Progress.stops.slice(6*chapter,6*chapter+6).map(button).join('')}</div></div>` :
          sections.map(i => `<h4>${th('journey.book'+i)}</h4><div class="trip-stops trip-book">${FI.Progress.stops.slice(i*6,i*6+6).map(button).join('')}</div>`).join('')}
        <p class="tip">${th('journey.tip')}</p>`
    }

    function cityCheck(stop) {
      const page = stories[stop.name], question = questions[stop.index]
      if (!page || !question) return null
      return { passage:page[0][0], prompt:question[uiLang()==='zh'?0:1], options:question.slice(2), answer:question[2] }
    }
    function culture(stop) {
      const page = stories[stop.name]
      if (!page) return ''
      const lang = uiLang() === 'zh' ? 1 : 2
      const words = page.slice(4)
      const question = questions[stop.index]
      function exercise(prompt,options,i) {
        const shift = (stop.index+i+1)%3
        return `<fieldset><legend>${prompt}</legend>
          ${options.slice(shift).concat(options.slice(0,shift)).map(word => `<button class="btn sm" lang="ja" data-modal="trip-answer" data-index="${stop.index}" data-correct="${word===options[0]}">${word}</button>`).join('')}
          <output aria-live="polite"></output></fieldset>`
      }
      const line = entry => `<button data-modal="trip-listen" data-index="${stop.index}">
        <span><b lang="ja">${entry[0]}</b><small>${entry[lang]}</small></span>${FI.icon('speaker')}</button>`
      return `<details class="trip-culture"><summary>${th('journey.culture')}</summary>
        ${page.slice(0,4).map(line).join('')}
        <div class="trip-words">${words.map(line).join('')}</div>
        <div class="trip-links">${words.map(([term]) => {
          const word = window.FI_DATA.pack.words.find(w => w.lemma.toLowerCase() === term.toLowerCase())
          return word ? `<button class="btn sm" data-modal="city-word" data-id="${word.id}">${FI.icon('book')} ${term}</button>` : ''
        }).join('')}</div>
        <h4>${th('journey.quiz')}</h4>
        ${exercise(question[lang-1],question.slice(2),2)}
        ${[0,1].map(i => {
          const answer = (stop.index+i)%words.length
          return exercise(words[answer][lang],[0,1,3].map(j=>words[(answer+j)%words.length][0]),i)
        }).join('')}</details>`
    }

    function arrival(stop, interactive = false) {
      if (!stop) return ''
      const tag = interactive ? 'button' : 'div'
      return `<${tag} class="trip-arrival" data-arrival="${stop.index}" ${interactive ? 'data-act="journey"' : ''}>${stamp(stop)}
        <span><small>${label(stop)} · ${th('journey.arrived',{city:city(stop)})}</small><b lang="ja">${stop.greeting}</b>${stop.index%6===5 ? `<small>${th('journey.get')} · ${th('journey.reward'+stop.chapter)}</small>` : ''}</span></${tag}>`
    }

    function reveal(stop, target, chime) {
      if (!target || target.classList.contains('trip-new')) return
      const scene = document.createElement('span')
      scene.className = 'arrival-view'
      scene.setAttribute('aria-hidden','true')
      scene.innerHTML = landscape(stop,'arrival') + `<svg class="arrival-train" viewBox="0 0 80 32">
        <path fill="#b94932" d="M0 1h59q8 0 20 22v4H0Z"/>
        <path fill="#ffe6ac" d="M4 6h12v10H4zm17 0h12v10H21zm17 0h12v10H38zm18 0h7l8 10H56Z"/>
        <path stroke="white" stroke-width="3" d="M0 22h77"/>
        ${[11,40,68].map(x=>circle(x,27,4,ink)).join('')}</svg>`
      target.prepend(scene)
      target.classList.add('trip-new')
      const stamp = target.querySelector('.trip-stamp')
      stamp.addEventListener('animationstart',e=>{
        if (e.animationName === 'trip-ink' && target.isConnected && !target.closest('.leaving')) chime()
      },{once:true})
      const banner = target.closest('.reading-milestone')
      if (banner) {
        const close = document.createElement('button')
        close.className = 'btn only-ico trip-skip'
        close.setAttribute('aria-label',th('common.close'))
        close.innerHTML = FI.icon('close')
        close.onclick = () => banner.remove()
        banner.append(close)
      }
    }

    function calendar(state, month) {
      const {days} = FI.Streak.streakStats(state)
      const date = n => new Date(month.getFullYear(),month.getMonth(),n,12)
      const iso = FI.Streak.localDay
      const locale = uiLang()==='en' ? 'en-GB' : 'zh-CN'
      const year = month.getFullYear(), monthId = iso(month).slice(0,7)
      const yearDays = days.filter(d=>d.startsWith(year+'-'))
      const months = new Set(yearDays.map(d=>d.slice(5,7)))
      const set = new Set(yearDays)
      const now = iso(new Date())
      const cells = Array.from({length: new Date(year,month.getMonth()+1,0).getDate()}, (_,i) => {
        const d = iso(date(i+1))
        return `<span class="${set.has(d)?'studied':''}" ${d===now?'aria-current="date"':''}>${i+1}<span class="sr-only">${th(set.has(d)?'week.active':'week.rest')}</span></span>`
      })
      const skip = (date(1).getDay()+6)%7
      // If the user steps through a gap between study years, keep that year selectable.
      const years = [...new Set([String(year), now.slice(0,4), ...days.map(d=>d.slice(0,4))])].sort().reverse()
      return `${header('profile.calendar')}<div class="trip-month">
        <button class="btn only-ico" data-modal="cal-prev" aria-label="${th('calendar.prev')}" ${!days.length || monthId <= days[0].slice(0,7)?'disabled':''}>${FI.icon('left')}</button>
        <b>${month.toLocaleDateString(locale,{month:'long',year:'numeric'})}</b>
        <button class="btn only-ico" data-modal="cal-next" aria-label="${th('calendar.next')}" ${monthId >= now.slice(0,7)?'disabled':''}>${FI.icon('right')}</button>
        </div><div class="month-days">
          ${Array.from({length:7},(_,i)=>`<small>${new Date(2024,0,i+1).toLocaleDateString(locale,{weekday:uiLang()==='en'?'short':'narrow'})}</small>`).join('')}
          ${'<i></i>'.repeat(skip)}${cells.join('')}
        </div>
        <p class="tip">${th('calendar.month',{n:yearDays.filter(d=>d.startsWith(monthId)).length})}</p>
        <div class="trip-year"><div class="me-line"><b>${th('calendar.year',{year})}</b>
          <select aria-label="${th('calendar.year',{year})}" id="trip-year">${years.map(y=>`<option ${+y===year?'selected':''}>${y}</option>`).join('')}</select></div>
          <p>${th('calendar.days',{n:yearDays.length})} · ${th('calendar.run',{n:FI.Streak.normalizeStreak({days:yearDays}).longest})} · ${th('calendar.months',{n:months.size})}</p>
          ${new Set([...months].map(m=>Math.floor((+m-1)/3))).size===4 ? `<strong>${FI.icon('sparkles')}${th('calendar.surprise')}</strong><small>${th('calendar.seasons')}</small>`:''}
        </div>`
    }
    return { cityCheck, hero, poster, album, saveAlbum, reveal, bindMap, passport, arrival, calendar, postcard, label, landscape, sceneImage }
  }
})()
