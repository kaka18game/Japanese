// Japanese sentence targets are exact surfaces. There are no word boundaries between particles.
;(function(FI) {
  FI.sentenceTarget = item => {
    const {answer,fiText,hint} = item
    if (!answer || fiText.split(answer).length !== 2) return null
    return {answer,fiLine:fiText.replace(answer,'______'),skill:'word',zh:hint[0],en:hint[1]}
  }
  FI.scenes = ['cafe','price','street'].map((id,i)=>({
    id,groups:[1,2].map(j=>'N5-W-0'+(i*2+j)), sentence:'scene'+i, correct:[1,2,0][i]
  }))
  FI.nextScene = state => FI.scenes.find(s=>!state.scenes?.[s.id] &&
    s.groups.every(id=>state.groups[id]?.status==='completed'))
  FI.formLabels = (type,lang) => {
    const en = lang==='en'
    return type==='case'
      ? {heading: en?'Noun + particle':'名词与助词',
        labels:en?['Topic','Subject','Object','Possession']:['主题','主语','宾语','所属']}
      : {heading: en?'Verb forms':'动词活用',
        labels:en?['Polite','Negative','Te-form','Past']:['ます形','ない形','て形','た形']}
  }
})(window.FI)
