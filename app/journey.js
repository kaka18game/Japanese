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
  const house = (x, y, color, snow = false) => `<g transform="translate(${x} ${y})">
    <path fill="${color}" d="M0 0v-29l21-17 21 17V0Z"/><path d="M-3-27 21-46 46-27" fill="none" stroke="${snow ? '#eef9ff' : '#4e3940'}" stroke-width="5"/>
    <path fill="#ffe6a1" d="M6-22h7v9H6zm23 0h7v9h-7zM18-32h6v6h-6Z"/><path fill="#593e3c" d="M17 0v-16h8V0Z"/></g>`
  const sights = [
    () => `<g transform="translate(322 33)">
      <path d="M0 99V57h23V40h45v17h24v42Z" fill="#fffbee"/>
      <path d="M-4 58h100L46 36Z" fill="#d4dfdf"/><path d="M-3 57h99M1 92h90" stroke="#f9ffff" stroke-width="5"/>
      <path fill="#97b6c1" d="M10 63h5v24h-5zm16 0h5v24h-5zm17 0h5v24h-5zm17 0h5v24h-5zm16 0h5v24h-5Z"/>
      <path d="M24 40Q24 15 46 12Q68 15 68 40ZM3 52Q3 40 11 38Q19 40 19 52ZM73 52Q73 40 81 38Q89 40 89 52Z" fill="#326d72"/>
      <path d="M46 2v13m-4-9h8" stroke="#cb8726" stroke-width="2"/></g>
      ${house(415,134,'#d28645')}${house(278,134,'#d59660')}<path d="M309 153h58l-12 10h-38Z" fill="#214761"/>
      <path d="M339 107v42h-24Zm5 12v30h18Z" fill="#fff8e6"/>`,
    () => `<path d="M331 101V62l26-27 29 27v39" fill="#fff1df"/><path d="M324 67 357 30l36 37" fill="none" stroke="#7e3f31" stroke-width="8"/>
      ${[0,1,2,3].map((i)=>house(271+i*47,137-i%2*6,i%2?'#ac4936':'#cc5c46')).join('')}
      <path d="M264 138h207m-188 0v12m50-12v12m86-12v12" stroke="#7c4940" stroke-width="5"/>`,
    () => `<path fill="#355f76" d="M329 131l7-80h6l7 80Zm-8-86h36l-6 10h-24Z"/><rect x="322" y="37" width="34" height="7" rx="3" fill="#27516a"/>
      <path d="M339 37V10" stroke="#355f76" stroke-width="2"/>${house(368,135,'#ae5242')}${house(413,135,'#c07549')}`,
    () => `<path d="M352 132l10-86h17l10 86Z" fill="#fff7eb"/><path d="M359 71h23l2 19h-27Z" fill="#dc6047"/>
      <path d="M353 44h35M354 47h33" stroke="#233d5c" stroke-width="4"/><path fill="#ffe088" stroke="#46576e" stroke-width="3" d="M361 42V27h19v15Z"/>
      <path d="M352 28h37l-19-15Z" fill="#bc513e"/>${house(391,134,'#ac483b')}`,
    () => `${pine(322,57,1.1,'#225371')}${pine(412,46,1.35,'#285475')}
      <g transform="translate(330 145) scale(1.5)">${house(0,0,'#bc5139',true)}</g>
      <path d="M246 156q109-31 234-8v44H248Z" fill="#eff8ff"/>`,
    () => `<path d="M274 100l70-44 64 44 39-22 33 21v32H270Z" fill="#6990b3"/>
      <path d="M322 70l22-14 30 20-18-5-10 6-7-9Z" fill="#e1f3ff"/>
      ${pine(359,84,.87,'#163b59')}${pine(381,63,1.22,'#205576')}${house(394,145,'#ad5042',true)}`,
    () => `<path fill="#225950" d="M239 128Q300 100 418 122L480 148H239Z"/>
      ${pine(286,75,1.5,'#1b5a52')}${pine(313,52,2,'#337963')}${pine(425,60,1.8,'#174650')}
      ${house(345,130,'#c15a38')}<path d="M360 130v12h33" stroke="#e1bb91" fill="none" stroke-width="6"/>
      <path fill="#e48041" d="M292 154h76q-25 18-76 0"/>`,
    () => `<path d="M267 97h57v-9h18l-4 9h77v38H267z" fill="#2b5772"/>
      <path d="M267 109h148m-119 0v26m35-26v26m34-26v26" stroke="#91d4ee" stroke-width="6"/>
      <path d="M400 110V68h11v42M391 55h29l-6 14h-17z" fill="#315773"/>
      <path d="M272 69l34-8-26-23 8-2 40 20 32-7q15-1 11 5l-42 13-15 20-8 1 5-18-31 5z" fill="#fff"/>`,
    () => `<path fill="#485d56" d="M260 141l39-30h124l30 30Z"/>
      <path fill="#a24638" d="M302 123V60h29v17h59V60h29v63Z"/>
      <path fill="#693a36" d="M294 61l22-31 22 31m45 0 22-31 22 31M330 77l13-22h34l14 22"/>
      <path fill="#542f33" d="M350 123v-17a10 10 0 0 1 20 0v17Z"/>
      <path stroke="#ffcd91" stroke-width="5" d="M316 72v11m89-11v11m-62 4v7m34-7v7"/>`,
  ]

  // Landmark silhouettes use a shared 200 × 140 drawing area over the right bank.
  const ink = '#234560', cream = '#fff1ce', brick = '#b64e38', gold = '#ffbd52', ice = '#ecf9ff'
  const path = (d,fill=ink) => `<path fill="${fill}" d="${d}"/>`
  const line = (d,color=ink,width=3) => `<path fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" d="${d}"/>`
  const circle = (cx,cy,r,fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`
  const row = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('')
  const windows = (x,y,n) => row(n,i=>path(`M${x+14*i} ${y}h6v10h-6Z`,gold))
  const cliff = (color='#496e7d') => path('M-136 154L-10 98 15 99 33 82 70 97 87 119 192 139 200 161Z',color)
  const bridge = (high) => line('M0 113H197M40 114v22m115-22v22',ink,6)+
    (high ? line('M40 111V31m115 80V31',cream,6)+line('M0 111L40 39 96 111 155 39 198 112M12 111L40 57 82 111M111 110L155 57 186 111',cream,2)
      : line('M12 125Q98 -5 187 125',brick,8)+line('M36 95v16m24-34v34m24-42v42m24-42v42m24-36v36m24-26v26',brick,3))
  const peaks = path('M-192 140L-45 133 50 43 73 64 106 30 216 123V145H-192Z','#637eac')+
    path('M12 79L50 43 73 64 106 30 166 81 125 62 115 68 101 48 81 78 50 59 42 73Z',ice)
  const slope = path('M-268 158Q-188 144-80 104Q44 55 244 137L244 192H-268Z',ice)
  const lift = (x,y,color) => `<g transform="translate(${x} ${y})">${line('M0 0v14')+path('M-17 14h34l4 25-7 8h-28l-7-8Z',color)+path('M-13 18h26l2 16h-30Z',ink)+line('M0 17v18',cream,2)}</g>`
  const trees = (n,x,y) => row(n,i=>pine(x+i*17,y+(i%3)*6,.8-(i%3)*.11,['#183e4b','#285764','#1b615d'][i%3]))
  const rapid = path('M-268 192L-104 159-20 91Q46 100 62 127L100 90 220 108V192Z','#456071')+
    path('M48 93q71 22 102 2l-37 34 72 31-157 9 65-43Z','#6fd3d7')+
    line('M80 110l27 17-43 26m53-41-6 9m6 20 26 11M35 171l90-9',ice,5)
  const local = [
    // Lakes and forests
    () => slope+row(3,i=>`<g transform="translate(${i*44} ${i*11})">${path('M9 100V17h22L77 99Z','#436187')+line('M4 15h25l54 82h12',ice,5)+windows(13,24,1)}</g>`),
    () => path('M8 134V77L69 65V42L183 59V134Z',cream)+path('M69 65V42L96 39V134H69Z',brick)+line('M14 88h48m45-12h68m-68 16h68',ink,8)+trees(3,0,89),
    () => cliff()+trees(6,0,61)+path('M88 115l4-60h15l5 60Z',cream)+path('M74 38h53l-9 23H81Z')+line('M76 43h49',gold,5)+line('M100 35V8'),
    () => circle(51,110,31,cream)+circle(141,110,31,cream)+circle(51,110,26,'#7dbac4')+circle(141,110,26,'#7dbac4')+line('M51 110l22-41 22 41H51m44 0 30-41H73M95 110L68 59M141 110l-23-59h17M58 59h20',brick,6)+path('M38 71h26l-3 13H41Z'),
    () => house(118,124,brick)+row(2,i=>`<g transform="translate(${12+i*80} ${i*12})">${line('M0 131V82h72v49')+path('M-6 84l16-26h51l17 26Z',cream)+row(3,k=>path(`M${k*26-5} 84l14-26h8l-8 26Z`,brick))+path('M0 109h72v25H0Z','#966040')+row(6,k=>circle(k*11+7,105,6,k%2?gold:brick))}</g>`),
    () => path('M9 138V86h173v52Z','#948b76')+row(3,i=>`<g transform="translate(${i*60+14} ${i===1?0:15})">${path('M0 120V53h40v67Z','#b6a996')+path('M-5 54L20 18l25 36Z')+windows(10,64,2)}</g>`),
    // Northern lights
    () => path('M-6 102h195l-31 40H27Z')+path('M8 115h171l-5 8H14Z',brick)+path('M35 100V74h52V39h58v61Z',cream)+line('M104 36V11m-7 10h18')+line('M92 53h48',ink,8)+windows(42,83,7)+path('M-20 147l63-8 34 17h-85Zm121 6 73-17 35 15Z',ice),
    () => house(14,128,brick,true)+house(134,128,brick,true)+path('M50 132V81h89v51Z',brick)+path('M36 84L95 16l58 68Z','#713943')+line('M36 84L95 16l58 68',ice,7)+circle(95,61,11,gold)+windows(64,94,5)+line('M95 15V4'),
    () => circle(105,60,46,gold)+trees(10,5,79)+path('M32 41h98v61H32Z',cream)+line('M32 130V41h98v89')+path('M69 57l28 14-28 16Z',brick)+row(7,i=>circle(18+i*23,119+i%2*6,8,ink)),
    () => peaks+slope+line('M43 111q80-11 59-24t-3-13','#a9c9df',5)+line('M55 132h65l10-9M72 111v21m33-21v21',ink,4)+line('M59 111h59',brick,7),
    () => trees(11,0,34)+slope+path('M58 92q75 2 34 22t40 37l-97 9q-20-17 36-40t-13-28Z','#4184ac')+pine(137,48,1.5,ink),
    () => peaks+trees(8,5,83)+path('M45 137l51-90 52 90Z','#e9ae72')+path('M85 137l11-46 13 46Z',ink)+line('M83 26l16 27m11-26L94 53',cream),
    // Baltic coast
    () => house(122,132,'#db875a')+path('M53 130V46h30v47h43v37Z',brick)+path('M46 49l22-46 21 46Zm32 44 16-25h25l18 25Z','#24534e')+circle(68,64,7,cream)+bridge(false),
    () => row(3,i=>house(12+i*49,127,[gold,brick,cream][i]))+path('M95 140h90l-17 14h-54Z')+path('M145 134V52l37 82Zm-6 0H99l40-61Z',ice),
    () => row(4,i=>house(i*47,134-i%2*8,[brick,'#64a196',gold,'#d89478'][i]))+line('M10 140h173',cream,4)+line('M99 143V59')+circle(99,51,9,cream),
    () => path('M-268 180Q-95 158-45 98Q36 118 235 150V192H-268Z','#ffd799')+line('M117 137l-14-69',cream,5)+path('M58 81q21-74 96-23Z',brick)+path('M89 73Q98 32 118 67Z',cream)+line('M8 145l-8-52m26 55 11-40M4 122l20-34','#8d9446'),
    () => bridge(true)+path('M76 125h34l-5 8H81Z')+path('M92 122V94l-14 28Z',cream),
    () => path('M-6 118h194l-30 26H14Z')+line('M6 126h162',cream)+row(4,i=>`<g transform="translate(${i*40+22} ${i===3?12:0})">${line('M0 107V14')+row(3,j=>path(`M-17 ${j*26+25}h33q-7 11 0 22h-33q-7-11 0-22Z`,cream))}</g>`),
    // Eastern Finland
    () => path('M-26 156l68-55 138 14 22 41Z','#eab778')+row(3,i=>`<g transform="translate(${i*45+34} ${i===1?-27:0})">${path('M0 132V74h34v58Z','#ffce89')+path('M-6 74l23-39 23 39Z','#c38546')+windows(7,89,2)}</g>`),
    () => rapid+line('M-8 82h194M23 82v33m141-33v33',ink,7)+line('M25 110q75-52 140 0',cream,4),
    () => trees(10,0,52)+path('M-12 131q112-47 211 0Z','#419061')+line('M14 133l115-14m-46 5v18m-38-13v15',cream,5)+circle(136,56,19,gold),
    () => path('M-55 140L11 53l64 65 37-31 77 57Z','#54878f')+cliff()+line('M-7 115l35-25 15 8',ice,6)+pine(15,28,1.36,ink)+pine(40,57,.9,ink)+path('M95 125q25-14 77 0Z','#185c5e'),
    () => path('M14 138V67h154v71Z','#874832')+row(8,i=>line(`M14 ${i*9+70}h154`,'#653931',2))+path('M3 71l48-40h81l48 40Z')+path('M39 75l52-47 51 47Z','#aa4e32')+line('M39 75l52-47 51 47M59 75v57m64 0V75',cream,4)+windows(25,91,10)+path('M76 134V94h28v40Z'),
    () => path('M8 131V83h39v12h42V71h28v22h47v38Z','#796e63')+line('M0 75h187M43 75v50m89-50v50',cream,6)+row(3,i=>circle(i*43+39,119,10,ink)),
    // Far north
    () => trees(10,0,32)+rapid+path('M-22 67l63 13 16 45-63 30Zm227-16-62 41 9 32 62 17Z','#a55236')+line('M0 88l38 7m128-3 23-10','#ffae72'),
    () => peaks+slope+line('M-8 93L192 25M98 57v51',ink)+row(3,i=>line(`M${40+48*i} ${77-16*i}v19h12`,brick,4)),
    () => peaks+line('M-10 88L212 17',cream)+lift(54,68,gold)+lift(145,38,brick),
    () => trees(12,0,36)+slope+line('M85 104L28 172m63-68-46 68','#96b9d8',4)+line('M110 133l37-86m-11 87-10-91',brick,7)+pine(164,56,1,ink),
    () => path('M-25 130L40 34l89 9 73 79Z','#6c7c96')+path('M20 64l20-30 89 9 25 29-51-17-33 11-19-14Z',ice)+line('M14 94l32-27m16 31 24-23m44 17-13-16',cream,2)+trees(4,7,103),
    () => peaks+bridge(false)+line('M1 116H190',ice,3)+pine(14,64,1.5,ink)+pine(180,50,1.8,ink),
  ]
  function landmark(stop) {
    if (stop.chapter === 0) return sights[stop.scene]()
    const shore = [7,8,9,10,11,13,14,17,18,19,20,22,24,26,28,29,34,35].includes(stop.index)
      ? path('M-104 153Q61 111 218 135L218 163Q86 146-104 153Z', stop.scene===4 || stop.scene===5 ? '#ccdff2':'#35665e') : ''
    return `<g transform="translate(268 0)">${shore}${local[stop.index-6]()}</g>`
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
    ctx.fillText('SUOMEN MATKA    /    '+label,65,top+75)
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
    ctx.fillText('SUOMI',0,-20)
    ctx.font = 'bold 59px system-ui'
    ctx.fillText(String(stop.index+1).padStart(2,'0'),0,45)
    const a = document.createElement('a')
    a.download = 'SisuMind-' + stop.name + (portrait ? '-portrait' : '') + '.png'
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
    const [place,cn,en] = [['駅','车站','station'],['公園','公园','park'],['ホテル','酒店','hotel'],['市場','市场','market'],['喫茶店','咖啡馆','café'],['図書館','图书馆','library']][index%6]
    stories[name]=[
      [`今日は${name}に着きました。これから${place}に行きます。`,`今天到了${zh}，接下来去${cn}。`,`I arrived in ${name} today. I am heading to the ${en}.`],
      [place+'はどこですか。',cn+'在哪里？','Where is the '+en+'?'],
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
      <b>FI · ${String(s.index+1).padStart(2,'0')}</b></span>`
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

    // Approximate positions on a small, deliberately schematic map of Finland.
    const points = [[95,299],[111,295],[88,300],[98,291],[80,265],[89,279],
      [108,277],[110,246],[144,225],[97,164],[132,262],[155,253],
      [84,143],[98,121],[112,96],[130,78],[135,67],[122,58],
      [52,295],[46,292],[39,281],[39,268],[31,230],[15,304],
      [145,276],[155,272],[177,242],[174,227],[170,212],[134,195],
      [156,144],[156,136],[86,88],[76,97],[29,48],[113,20]]
    function season() {
      const month = Number(new Intl.DateTimeFormat('en', {month:'numeric', timeZone:'Europe/Helsinki'}).format(new Date()))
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
        <path d="M33 296L38 255 22 229 43 216 51 207 75 191 91 169 85 150 71 146 76 120 61 91 63 74 21 53 28 39 59 57 81 51 91 26 116 10 131 19 129 32 151 45 149 69 141 83 156 112 153 124 166 130 159 157 171 178 160 192 190 216 191 234 161 268 138 287 110 302 66 313Z M8 305l7-8 9 6-7 8Z" fill="#f6f3df" stroke="#a6c9ba" stroke-width="2"/>
        <path d="M126 235l16-15-9 23 14-3-11 13-15 7 5-14-13 4zm-26 14 4 26-9-7zm16-201 16-6 3 10-15 5z" fill="#b2dbe2"/>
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
      ctx.fillText('SUOMEN MATKA    /    0'+(i+1),68,98)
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
        </style><main><header><small>SISUMIND · SUOMEN MATKA</small><h1>${title}</h1>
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
