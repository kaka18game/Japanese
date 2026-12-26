// Local recordings. Keep previews separate from the saved track and pause on mute.
;(function(FI){
  const music = new Audio()
  music.loop = true
  let playing = false, track = 'mist', preview = '', timer, callback
  function sync(){
    const id = preview || track
    if (!playing && !preview) { music.pause(); return }
    if (music.dataset.id !== id) {
      music.src = FI.pictureURL({path:'assets/sound/'+id+'.mp3'})
      music.dataset.id = id
    }
    if (music.paused) music.play().catch(()=>{})
  }
  function endPreview(){
    clearTimeout(timer)
    preview=''
    sync()
  }
  FI.Bgm = {
    start(id){playing=true;track=id;sync()},
    stop(){playing=false;sync()},
    previewTrack:()=>preview,
    setVolume(value){music.volume=FI.sanitizeVolume(value)/400},
    setTrack(value){track=value;sync()},
    preview(id,done){
      const active=preview===id
      endPreview()
      if(active)return
      preview=id;callback=done;sync()
      timer=setTimeout(()=>{endPreview();callback?.()},12000)
    },
    endPreview
  }
  document.addEventListener('pointerdown',()=>{if(music.paused)sync()},{passive:true})
  let enabled=true
  FI.Sfx = {
    setEnabled(v){enabled=v},
    play(name){
      if(!enabled||window.FI_FAST_TEST)return
      const n=({tap:0,correct:1,wrong:2,complete:3,stamp:3})[name]??0
      const cue=new Audio(FI.pictureURL({path:'assets/sound/'+n+'.mp3'}))
      cue.volume=.24
      cue.play().catch(()=>{})
    }
  }
})(window.FI)
