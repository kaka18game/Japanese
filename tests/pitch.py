"""Optional check of the encoded MP3s. Requires numpy, soundfile and praat-parselmouth."""
import json
from pathlib import Path
import numpy as np
import parselmouth
import soundfile

root=Path(__file__).resolve().parents[1]
index=json.loads((root/'app/voice-index.js').read_text().split('=',1)[1].split(';\n')[0])

for word,direction in [('雨|あめ',-1),('飴|あめ',1),('箸|はし',-1),('橋|はし',1)]:
    samples,rate=soundfile.read(root/'assets/voice'/(index[word]+'.mp3'))
    contour=parselmouth.Sound(samples,sampling_frequency=rate).to_pitch(
        time_step=.005,pitch_floor=105,pitch_ceiling=430)
    freq=contour.selected_array['frequency']
    voiced=freq[freq>0]
    assert len(voiced)>20,word
    third=len(voiced)//3
    first,last=np.median(voiced[:third]),np.median(voiced[-third:])
    print(f'{word}  {first:.0f} → {last:.0f} Hz')
    assert (last-first)*direction>12,word
