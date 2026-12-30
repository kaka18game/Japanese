"""Optional check of the encoded MP3s. Requires numpy, soundfile and praat-parselmouth."""
import json
from pathlib import Path
import numpy as np
import parselmouth
import soundfile

root=Path(__file__).resolve().parents[1]
index=json.loads((root/'data/nemo-index.json').read_text())

def sound(word):
    samples,rate=soundfile.read(root/'assets/voice'/(index[word]+'.mp3'))
    return parselmouth.Sound(samples,sampling_frequency=rate)

def voiced_pitch(word):
    contour=sound(word).to_pitch(
        time_step=.005,pitch_floor=105,pitch_ceiling=430)
    freq=contour.selected_array['frequency']
    voiced=freq[freq>0]
    assert len(voiced)>20,word
    return voiced

for word,direction in [('雨|あめ',-1),('飴|あめ',1),('箸|はし',-1),('橋|はし',1)]:
    voiced=voiced_pitch(word)
    third=len(voiced)//3
    first,last=np.median(voiced[:third]),np.median(voiced[-third:])
    print(f'{word}  {first:.0f} → {last:.0f} Hz')
    assert (last-first)*direction>12,word

short=voiced_pitch('家|いえ')
long=voiced_pitch('いいえ|いいえ')
first,middle,last=map(np.median,np.array_split(long,3))
print(f'いえ vs いいえ voiced duration {len(short)*5} vs {len(long)*5} ms, いいえ {first:.0f} → {middle:.0f} → {last:.0f} Hz')
assert (len(long)-len(short))*.005>.08
assert min(middle,last)>first+12
ask,reply=[np.median(voiced_pitch(t)) for t in ['大阪から来ましたか。','いいえ、東京から来ました。']]
print(f'蓮 {ask:.0f} Hz, 春 {reply:.0f} Hz')
assert reply-ask>35

# A lengthened i alone could pass the duration test. Look for the change
# toward e (higher first formant) in the final third of this specific take.
no=sound('いいえ|いいえ')
formants=no.to_formant_burg()
track=no.to_pitch(time_step=.005,pitch_floor=105,pitch_ceiling=430)
times=track.xs()[track.selected_array['frequency']>0]
f1=np.array([formants.get_value_at_time(1,t) for t in times])
early,mid,end=map(np.nanmedian,np.array_split(f1,3))
print(f'いいえ first formant {early:.0f} → {mid:.0f} → {end:.0f} Hz')
assert end>max(early,mid)+90
for a,b in [('きて','きって'),('ビル|ビル','ビール|ビール'),('おばさん','おばあさん|おばあさん')]:
    extra=sound(b).duration-sound(a).duration
    print(f'{a} → {b} +{extra*1000:.0f} ms')
    assert extra>.055

# Decode the full offline pack, including alternate lines rarely hit in UI tests.
clips=list((root/'assets/voice').glob('*.mp3'))
for path in clips:
    signal,sr=soundfile.read(path)
    assert sr==24000 and signal.ndim==1 and len(signal)>sr*.15,path
    assert np.isfinite(signal).all() and np.max(np.abs(signal))>.05,path
print(f'Decoded {len(clips)} mono clips at 24 kHz')
