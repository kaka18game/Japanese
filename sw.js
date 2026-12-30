// Only installed after the first explicit offline chapter download.
// CI stamps a new snapshot on each deployment. Scope caches to this Pages path.
const base = self.registration.scope
const prefix = 'nihongo-island:' + base
const shell = prefix + 'shell:island-5'
const index = new URL('index.html', base).href
self.addEventListener('install', event => event.waitUntil((async () => {
  const home = await fetch(index, {cache:'reload'})
  if (!home.ok) throw new Error('Cannot cache the reader')
  const html = await home.clone().text()
  const scripts = [...html.matchAll(/<script[^>]* src="(app\/[\w-]+\.js)"/g)].map(m => m[1])
  if (!scripts.includes('app/main.js')) throw new Error('Incomplete application')
  const cache = await caches.open(shell)
  const files = [...scripts,'app/share-card.js','app/share-preview.js','app/card-thumbs.js','app/styles.css','app/palette.css','assets/kyoto.svg','assets/windchime.svg',
    'assets/ui/favicon.svg','assets/ui/icon-192.png','assets/ui/icon-512.png','manifest.webmanifest']
  await cache.addAll(files.map(file => new Request(new URL(file,base),{cache:'reload'})))
  await cache.put(index, home)
})()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix+'shell:') && key !== shell) await caches.delete(key)
  }
  await self.clients.claim()
})()))

// Bound startup delays on a stalled connection. Use only successful
// responses from this release's installed snapshot as a fallback. Missing
// optional resources still use ordinary fetch and never get an HTML page.
async function onlineOrSnapshot(request, key) {
  const cached = await caches.match(key,{cacheName:shell})
  if (!cached) return fetch(request)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 3500)
  try {
    const response = await fetch(request,{signal:controller.signal})
    return response.status >= 500 ? cached : response
  } catch { return cached }
  finally { clearTimeout(timer) }
}
self.addEventListener('fetch', event => {
  const request = event.request
  if(request.url.startsWith('https://translate.google.com/translate_tts?') && request.method==='GET'){
    event.respondWith(caches.match(request.url).then(hit=>hit || fetch(request)))
    return
  }
  if (request.method !== 'GET' || !request.url.startsWith(base)) return
  const path = request.url.slice(base.length).split('?')[0]
  if (/^(?:assets\/)?voice\/[a-f0-9]+\.mp3$/.test(path)) {
    event.respondWith(caches.match(request.url).then(hit=>hit || fetch(request)))
    return
  }
  // The illustration is optional and only requested when the CSS selects
  // a holiday. Cache the first successful request for this release, without
  // adding a seasonal download to every installation throughout the year.
  if (path === 'assets/ui/joulu.jpg') {
    event.respondWith((async()=>{
      const cache = await caches.open(shell)
      const hit = await cache.match(request)
      if (hit) return hit
      const response = await fetch(request)
      if (response.ok) {
        try { await cache.put(request,response.clone()) } catch { /* quota is optional */ }
      }
      return response
    })())
    return
  }
  const home = !path || path === 'index.html'
  if (!home && !/^(app\/|assets\/(?:kyoto|windchime)|assets\/ui\/(?:favicon|icon-)|manifest\.webmanifest)/.test(path)) return
  event.respondWith(onlineOrSnapshot(request,home ? index : request.url))
})
