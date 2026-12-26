// Build the double-click edition from the web app. No dependency or network required.
const fs = require('node:fs')
const path = require('node:path')
process.chdir(path.join(__dirname,'..'))
const read = p=>fs.readFileSync(p,'utf8')
function uri(p) {
  const mime = {'.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg'}[path.extname(p)]
  return 'data:'+mime+';base64,'+fs.readFileSync(p).toString('base64')
}
const script = source=>'<script>\n'+source.replace(/<\/script/gi,'<\\/script')+'\n</script>'
const resources = {}
for(const dir of ['sound','voice'])for(const file of fs.readdirSync('assets/'+dir)){
  const p='assets/'+dir+'/'+file
  resources[p]=uri(p)
}
const docs=['classic.html','data/words.csv','data/sentences.csv','CREDITS.md'].map(p=>[p,read(p)])
docs.find(([p])=>p==='CREDITS.md')[1]+='\n\n'+read('LICENSE.finnish-learn')
const support=script(`
  window.FI_MEDIA = Object.assign({},window.FI_CARD_THUMBS,${JSON.stringify(resources)})
  const docs = new Map(${JSON.stringify(docs)})
  docs.set('app/data.js','window.FI_DATA = '+JSON.stringify(window.FI_DATA))
  document.addEventListener('click',e=>{
    const link=e.target.closest('a')
    const p=link?.getAttribute('href')
    if(!docs.has(p))return
    e.preventDefault()
    const a=document.createElement('a')
    const content=new Blob([docs.get(p)],{type:'text/plain;charset=utf-8'})
    a.href=URL.createObjectURL(content)
    a.download=p.split('/').pop()
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  },true)
`)
let css=read('app/styles.css').replace('@import url("./palette.css");',read('app/palette.css'))
const assets=new Map()
css=css.replace(/url\(["']?\.\.\/(assets\/[\w./-]+)["']?\)/g,(_,p)=>{
  if(!assets.has(p))assets.set(p,'--media-'+assets.size)
  return 'var('+assets.get(p)+')'
})
css=':root{'+[...assets].map(([p,key])=>key+':url('+uri(p)+')').join(';')+'}\n'+css
const html=read('index.html')
 .replace(/<link rel="(?:manifest|preload)"[^>]*>/g,'')
 .replace('assets/ui/favicon.svg',uri('assets/ui/favicon.svg'))
 .replace('<link rel="stylesheet" href="app/styles.css">',()=>'<style>'+css+'</style>')
 .replace(/<script defer src="app\/([\w-]+).js"><\/script>/g,(_,name)=>{
    if(name==='offline')return ''
    const prelude=name==='main'?script(read('app/card-thumbs.js'))+support+script(read('app/share-card.js'))+
       script(read('app/share-preview.js').replace('document.currentScript.src','location.href')):''
    const src=read('app/'+name+'.js').replace('打开旧版与导入旧备份','下载旧版以导入旧备份').replace('Open classic and import old backups','Download classic for old backups')
    return prelude+script(src)
 })
fs.writeFileSync('日语岛_N3.html',html)
