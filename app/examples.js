// Study units are keyed by the complete sentence rather than a global surface lookup.
;(function (FI) {
  const rows=window.JA_SEGMENTS
  const examples=new Map()
  const headwords=new Map()
  const key=(word,kana)=>word+' '+FI.kanaFold(kana)
  for(const w of FI_DATA.pack.words){
    examples.set(w.example.fi,w.example)
    headwords.set(key(w.lemma,w.reading),w)
  }
  for(const s of FI_DATA.pack.sentences)examples.set(s.fiText,{zh:s.zhText,en:s.enText})
  for(const g of JA_GRAMMAR)for(const e of g.examples||[])if(!examples.has(e.ja))examples.set(e.ja,e)
  for(const c of FI_LIBRARY.chapters)for(const t of c.texts)for(const l of t.lines){
    examples.set(l.text,l.translation)
    if(l.spoken)examples.set(l.spoken,l.translation)
  }
  const notes={
    'いいえ、東京から来ました。':'先用「いいえ」否定对方的猜测，停一下，再说真正的出发地。「東京から」表示从东京来。注意「いいえ」有三拍，「家（いえ）」只有两拍。',
    'いいえ、これは抹茶ではありません。':'「いいえ」单独回应前一个问题。「これは」提示话题，「抹茶ではありません」是礼貌的否定说法。先跟读三拍的「いいえ」，再接后半句。',
    '七月の京都は暑いです。':'月份「七月」读しちがつ。「七月の京都」是整个话题，は提示话题，暑い说的是天气。热茶烫手时则写成「熱い」。',
    '新幹線が京都駅に着きました。':'が标出到站的是新干线，に标出到达的地点。着く是五段动词，去掉く，加きました，表示已经到达。',
    '春は大きなかばんを持っています。':'这里的春（はる）是人名。大きな直接修饰かばん，持っています描述正提着包的状态。注意持つ的て形是持って。',
    'すみません、中央口はどこですか。':'中央口读ちゅうおうぐち，在这里指车站中央检票口。问路时先说すみません，再把中央口换成西口或東口就能问其他出口。',
    '地下鉄で10分です。':'で表示交通方式。10分读じゅっぷん，表示所需时间。改成「地下鉄で10分かかります」也可以。',
    'はい、七条駅で降ります。':'七条駅在京都读しちじょうえき。で表示下车这一动作发生的地点。对比「七条駅に着きます」中表示到达地点的に。',
    '水を一杯ください。':'在店里点单时，用「物品＋を＋数量＋ください」。水是想要的东西，一杯是数量。想要两杯，就说「水を二杯ください」。',
    '毎朝、牛乳を飲みます。':'毎朝说明习惯，牛乳是喝的东西。把牛乳换成お茶，就变成每天早上喝茶。这里的ます表示礼貌，结合毎朝理解为习惯。',
    'コーヒーに砂糖を入れますか。':'「容器或目标＋に＋东西＋を＋入れる」。咖啡是糖要放进去的地方，糖才是被放进去的东西。か把这句话变成了问题。',
    '朝ご飯にパンを食べます。':'朝ご飯に表示“作为早饭”，パンを才是吃的内容。同一个に在「六時に」里表示时间。',
    'この魚はおいしいです。':'この要和名词魚连用。は提出话题，后面用い形容词おいしい评价味道。去掉です，句子就成了简体。',
    'お茶をどうぞ。':'递茶时常说「お茶をどうぞ」，省略了表示喝或接过的动作。可把お茶换成コーヒー。',
    '朝は何を飲む？':'用朝は限定“早上”这个话题，何を（なにを）问喝的是什么。换成礼貌说法是「朝は何を飲みますか」。',
    '一緒に朝ご飯を食べる？':'「一緒に」作状语，表示一起做。句末动词用原形并升调，是向熟人发出的邀请。',
    '卵を二つ買いました。':'二つ读ふたつ，放在卵を后面。買いました是礼貌过去式，把ました换成ます就不再表示过去。',
    '朝、六時に起きます。':'朝交代大概时段，六時に给出具体时间。这里的に可以译为“在……点”。',
    'この店は何時までですか。':'「何時まで」读なんじまで，问结束时间。在店里这样说，通常是问营业到几点。',
    '何を買うの？':'「何を」问买的东西。句末的の用来柔和地询问情况，和表示所属的の不同。',
    'お金が足りません。':'が标出不足的东西。足りる变成足ります，再把ます换成ません，就是“不够”。',
    'このかばんは高いです。':'说到包时，高い通常是“贵”。换成「山が高い」，高い就表示海拔高。',
    '車で行きましょう。':'車で表示出行方式。行きましょう用来提议同行，意思是“我们坐车去吧”。',
    '本を読みます。':'本是读的对象，所以接を。読みます由読む变来，读作よみます。',
    '家に帰ります。':'家是帰る的目的地。把に换成へ也能表示回家的方向，へ作助词读え。',
    '学校まで歩きます。':'まで表示步行的终点。学校まで是“一直走到学校”，学校で则是“在学校里”。',
    '犬が庭にいます。':'犬が点出谁在那里，庭に说明所在地点。说有生命的人或动物常用いる，物品则用ある。',
    '猫が寝ています。':'这里的「寝て＋います」表示猫正处于睡眠中。若说「猫が寝ます」，就没有强调此刻的状态。',
    'この道をまっすぐ行きます。':'移动动词前的を可以标记经过的路线。道是走过的路，まっすぐ表示笔直地。',
    'バスを待っています。':'待つ的て形是待って，促音っ要留一拍。后接います表示正在等待。',
    '電車で学校に行きます。':'で标记交通工具电车，に标记目的地学校。两者分工不同。'
  }
  function particle(row,i){
    const [s,,,,,,,sub]=row[i], left=row[i-1]?.[0]||'', right=row[i+1]?.[0]||''
    const chunk=left+s
    const predicate=row.slice(i+1).find(w=>w[3]?.includes('动词')&&!w[3].includes('助'))?.[2]
    if(s==='を'){
      if(/道|通り|橋|廊下|公園|空|街/.test(left)&&/歩く|行く|渡る|走る|飛ぶ|通る/.test(predicate))return chunk+' 表示移动所经过的路线。'
      if(/出る|降りる|離れる|出発する/.test(predicate))return chunk+' 标记离开的地点或交通工具。'
      return chunk+' 标出动作涉及的对象。を作助词读お。'
    }
    if(s==='に'){
      if(left==='一緒')return '一緒に表示一起做后面的动作。'
      if(/朝ご飯|朝食|昼食|夕食/.test(left)&&predicate==='食べる')return chunk+' 表示把后面的食物作为这一餐。'
      if(/時|分|日|月|朝|夜|曜日|年|ごろ|間$/.test(left))return chunk+' 指出时间点或时段。'
      if(/いる|ある|住む/.test(predicate))return chunk+' 表示存在或居住的地点。'
      if(/行く|来る|帰る|入る|着く|入れる|乗る|置く/.test(predicate))return chunk+' 标明动作的目标或去处。'
      if(/あげる|送る|会う|渡す|聞く|話す|教える/.test(predicate))return chunk+' 标记动作所指向的人或对象。'
      return chunk+' 与后面的谓语相连，常标记对象、时间或地点。'
    }
    if(s==='で'){
      if(sub==='接続助詞')return '连接前后两个动作。'
      if(/車|バス|飛行機|自転車|地下鉄|タクシー|船|ペン|箸|日本語|英語|電話|パソコン/.test(left))return chunk+' 表示使用的工具、语言或手段。'
      return chunk+' 常说明动作发生的场所、方式或原因。'
    }
    if(s==='が')return sub==='接続助詞'?'连接前后句，常带转折或铺垫语气。':chunk+' 指出后面描述的主体或对象。'
    if(s==='の')return !row[i+1]?.[1]?'句末の用来询问或解释情况。':row[i-1]?.[3]?.includes('动词')?'把前面的动作当作一件事来谈。':left+'の'+right+' 中，前面的词限定后面的名词。'
    if(s==='か')return !row[i+1]?.[1]?'放在句末表示疑问。':'表示选择、疑问或不确定。'
    return ({は:chunk+' 提出话题或作对比。は作助词读わ。',へ:chunk+' 指出方向。へ作助词读え。',まで:chunk+' 标出时间或空间的终点。',から:chunk+' 常标记起点或说明原因。',も:chunk+' 表示也、连……都。',と:'常表示并列、一起做某事、引用或条件。',て:'连接前后动作，或引出补助动词。',ね:'向对方寻求认同或共鸣。',よ:'向对方传达信息或提醒。',より:'引出比较对象或起点。',だけ:'表示范围限定，只有。',ば:'引出条件，如果……。',けど:'表示转折或缓和语气。',って:'口语中常用于引用或提出话题。',しか:'与否定搭配，表示只有。',ほど:'表示程度或大约的数量。',や:'列举部分例子。',ばかり:'表示限定或刚刚完成。'})[s]||'结合前后词理解这一助词的作用。'
  }
  function explain(row,i){
    const [s,,b,p,m,,form]=row[i]
    if(p==='助词')return particle(row,i)
    if(s.endsWith('てください')||s.endsWith('でください'))return '用动词て形加ください，礼貌地请求对方做这件事。'
    if(s.endsWith('てしまいました')||s.endsWith('でしまいました'))return 'て形加しまいました，表示事情已经发生，有时含懊恼或遗憾。'
    if(s==='ください'||s==='下さい')return row[i-1]?.[0]?.match(/[てで]$/)?'接在て形后，礼貌地请求对方做某事。':'请给我……。可以接在物品或数量后面。'
    const endings=[[/ませんでした$/,'礼貌过去否定，表示之前没有做。'],[/ません$/,'礼貌否定，表示不做或没有。'],[/ましょう$/,'用来提议或邀请对方一起做。'],[/ました$/,'礼貌过去式，表示动作已经发生。'],[/[てで]います?$/,'て形接いる，表示动作正在进行或状态持续。'],[/[てで]いる$/,'表示进行中的动作或持续的状态。'],[/ます$/,'礼貌的非过去式，可表示习惯或将来。'],[/なかった$/,'过去否定，表示当时没有发生。'],[/ない$/,'简体否定。'],[/たい$/,'表达想做某事的愿望。'],[/です$/,'使语气更礼貌。'],[/[てで]$/,'て形，可以连接后续动作或请求。'],[/[ただ]$/,'简体过去式。']]
    const rule=form&&endings.find(([re])=>re.test(s))
    if(rule){
      let stem=''
      if(p==='五段动词'&&/みます$/.test(s)&&b.endsWith('む'))stem='五段动词把词尾「む」换成「み」，再接「ます」。'
      else if(p==='一段动词'&&s===b.slice(0,-1)+'ます')stem='一段动词去掉词尾「る」，再接「ます」。'
      return stem+rule[1]
    }
    if(b!==s)return '这是「'+b+'」在本句中的形式。'
    if(p==='数量词')return '数词与量词连用，按整体读音记忆。'
    return ''
  }
  const box=document.createElement('dialog')
  box.className='ja-panel ja-inspect'
  box.setAttribute('aria-label','例句拆解')
  box.addEventListener('keydown',e=>e.stopPropagation())
  document.body.append(box)
  let ctx,save,current,position,book
  const en=()=>ctx.lang==='en'
  const pick=(zh,eng)=>en()?eng:zh
  const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const id=(t,i)=>t+'#'+i
  const list=()=>ctx.state.library.exampleWords||{}
  const button=(text,i,target,selected=false)=>{
    const surface=rows[text][i][0]
    return '<button type="button" class="ja-unit'+(target?' ex-word':'')+(selected?' selected':'')+'" data-study="'+esc(text)+'" data-unit="'+i+'" lang="ja">'+esc(surface)+'</button>'
  }
  function mark(text,token='',focus=-1,word=null){
    if(!Object.hasOwn(rows,text))return esc(text)
    const target=word?rows[text].findIndex(u=>u[2]===word.lemma&&FI.kanaFold(u[5])===FI.kanaFold(word.reading)):-1
    const byReading=word && !token && target<0?rows[text].findIndex(u=>u[5]&&FI.kanaFold(u[5])===FI.kanaFold(word.reading)):-1
    let start=0,found=token?text.indexOf(token):-1
    return rows[text].map(([s,r],i)=>{
      const active=target>=0?i===target:byReading>=0?i===byReading:found>=0&&start<=found&&start+s.length>found
      start+=s.length
      return r?button(text,i,active,focus===i):esc(s)
    }).join('')
  }
  function display(t,i,fromBook=false){
    const row=rows[t], word=row?.[i]
    if(!word?.[1])return
    ctx.stopSound()
    current=t;position=i;book=fromBook
    const [s,r,b,p,m,br,f]=word
    const ref=p!=='人名'&&headwords.get(key(b,br))
    const xs=row.map((w,n)=>w[1]?n:-1).filter(n=>n!==-1)
    const at=xs.indexOf(i),ex=examples.get(t)
    const trans=en()?ex?.en:ex?.zh||ex?.en
    const line=ex?.machineZh&&!en()?' · 机译':''
    const read=(label,what)=>'<button class="btn sm" data-hear="'+what+'">'+FI.icon('speaker')+label+'</button>'
    const saved=!!list()[id(t,i)]
    const note=explain(row,i)
    box.innerHTML=`<header><b>${pick('例句拆解','Sentence study')}　${at+1} / ${xs.length}</b><button class="btn sm" data-dismiss>${pick('关闭','Close')}</button></header>
      <div class="ja-content"><div class="ja-phrase" lang="ja">${mark(t,'',i)}</div>
      <div class="tip">${esc(trans)}${line}</div>
      <div class="actions">${read(pick('整句','Sentence'),'all')}${read(pick('慢速','Slow'),'slow')}</div>
      <section class="ja-definition">
        <div class="ja-lead"><b lang="ja">${esc(s)}</b><span lang="ja">${esc(r)}</span>${FI.Voice.pitch(s,r,en())}${read(pick('听读','Listen'),'unit')}</div>
        <span class="badge blue">${esc(p)}</span> ${ref?'<span class="badge">'+ref.cefr+'</span> ':''}<strong>${esc(en()&&ref?ref.senses[0].en:m||(p==='助词'?'':p==='助动词'?'补充时态、语气或判断':'暂无可靠释义'))}</strong>
        ${s!==b?'<p>原形　<b lang="ja">'+esc(b)+'</b>　'+esc(br)+read('原形','base')+'</p>':''}
        ${f?'<p>构成　<span lang="ja">'+esc(f)+'</span></p>':''}
        ${note?'<p>'+esc(note)+'</p>':''}
      </section>
      ${notes[t]?'<p class="ja-point"><b>这句话怎么用</b><br>'+esc(notes[t])+'</p>':''}
      <div class="ja-steps"><button class="btn sm" data-step="-1" ${at===0?'disabled':''}>${pick('上一个','Prev')}</button>
      <button class="btn sm primary" data-collect aria-pressed="${saved}">${FI.icon('bookmark')}${saved?pick('已收藏','Saved'):pick('收藏到例句本','Save word')}</button>
      <button class="btn sm" data-step="1" ${at===xs.length-1?'disabled':''}>${pick('下一个','Next')}</button></div>
      <p class="tip">点上方任意词切换。蓝色为选中词。分词和词义来自词典与规则，需结合语境判断。</p></div>`
    if(!box.open)box.showModal()
    box.scrollTop=0
  }
  const entries=()=>Object.keys(list()).map(k=>[k.slice(0,k.lastIndexOf('#')),Number(k.slice(k.lastIndexOf('#')+1))]).filter(([t,i])=>rows[t]?.[i]?.[1])
  function collection(){
    return '<p class="tip">'+pick('在词卡例句里点词，选「收藏到例句本」。这里保留词在原句中的样子。','Select words in an example to save them with their original sentence.')+'</p>'+entries().reverse().map(([t,i])=>`<button class="ja-kept" data-study="${esc(t)}" data-unit="${i}" data-book><b>${esc(rows[t][i][0])}</b>　${esc(rows[t][i][1])}<br>${esc(t)}</button>`).join('')
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-study]')
    if(!btn)return
    e.preventDefault();e.stopPropagation()
    display(btn.dataset.study,Number(btn.dataset.unit),btn.hasAttribute('data-book')||box.contains(btn)&&book)
  },true)
  box.onclose=()=>{ctx.stopSound();if(book)FI.Island.show('book')}
  box.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const d=b.dataset,row=rows[current],w=row[position]
    if('dismiss' in d)box.close()
    if(d.hear){
      const base=d.hear==='base',single=base||d.hear==='unit'
      ctx.speak(single?(base?w[2]:w[0]):current,d.hear==='slow'?'slow':'normal',single?'kana:'+(base?w[5]:w[1]):null,b)
    }
    if(d.step){
      const dir=Number(d.step)
      let n=position+dir
      while(row[n]&&!row[n][1])n+=dir
      if(row[n])display(current,n,book)
    }
    if('collect' in d){
      const saved=ctx.state.library.exampleWords??={}
      const k=id(current,position)
      if(saved[k])delete saved[k];else saved[k]=true
      save();display(current,position,book)
    }
  }
  FI.Examples={mark,button,collection,bind(context,persist){ctx=context;save=persist}}
})(window.FI)
