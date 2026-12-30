"""Native Japanese speech for course audio. Model files stay outside the website."""
import hashlib
import io
import os
import json
from pathlib import Path
import re
import wave

import lameenc
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
CAST={'春':10005,'蓮':10001,'祖母':10003,'店員':10007,'美咲':10004,
      '駅員':10000,'職人':10002,'運転手':10000,'子ども':10008,'':10006}
TEACHER=10005
VERSION='nemo-jp1'
def digest(spec):
    return hashlib.sha256((VERSION+json.dumps(spec,ensure_ascii=False)).encode()).hexdigest()[:16]

def utterance(t):
    # Keep kanji for the accent analyzer except where the context rules out
    # a common alternate reading. The text displayed to learners is unchanged.
    for src,dst in [('中央口','チュウオウグチ'),('錦市場','ニシキイチバ'),
                    ('蓮、','レン、'),('蓮に相談','レンに相談'),('何です','なんです'),
                    ('何時まで','なんじまで'),('三本お願い','さんぼんお願い'),
                    ('あと五分','あとごふん'),('ずつ手で','ずつてで'),('10分','じゅっぷん')]:
        t=t.replace(src,dst)
    if t.endswith('か') or re.search(r'(です|ます|でしょう|ません|いい|ました|でした|だろう)か。$',t):
        t=t.removesuffix('。')+'？'
    return t

def sentence(t,speaker=''):
    turns=re.fullmatch(r'「([^」]+)」\s*「([^」]+)」',t)
    if turns:
        return [[CAST[role],utterance(line)] for role,line in zip(('蓮','春'),turns.groups())]
    return [[CAST[speaker],utterance(t)]]

# VOICEVOX kana input spells a long vowel as another mora, e.g. キョオ.
VOWELS={ch:vowel for vowel,chars in zip('アイウエオ',(
    'アァカガサザタダナハバパマヤャラワヮ','イィキギシジチヂニヒビピミリ',
    'ウゥクグスズツヅヌフブプムユュルヴ','エェケゲセゼテデネヘベペメレ',
    'オォコゴソゾトドノホボポモヨョロヲ')) for ch in chars}

def kana_input(s):
    out=[]
    vowel=None
    for ch in s:
        if ch=='ー' and vowel:ch=vowel
        if ch!="'":vowel=VOWELS.get(ch)
        out.append(ch)
    return ''.join(out)

class Engine:
    def __init__(self,folder):
        from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile
        folder=Path(folder)
        lib=next(p for p in folder.rglob('libvoicevox_onnxruntime.so*') if p.is_file())
        ort=Onnxruntime.load_once(filename=str(lib))
        self.oj=OpenJtalk(str(folder/'dictionary'))
        self.syn=Synthesizer(ort,self.oj,acceleration_mode='CPU',cpu_num_threads=1)
        model=folder/'n0.vvm'
        if hashlib.sha256(model.read_bytes()).hexdigest()!='f9793559a0ecad1622c15e68674860d7d00ce2736cf02b3f46b083e989c74ec7':
            raise ValueError('Unexpected Nemo voice model')
        with VoiceModelFile.open(str(model)) as f:self.syn.load_voice_model(f)
        self.cache=folder/'clips'
        self.cache.mkdir(exist_ok=True)

    def query(self,who,text,pattern=None,native=None):
        if native:
            from voicevox_core import ParseKanaError
            try:
                q=self.syn.create_audio_query_from_kana(kana_input(native),who)
            except ParseKanaError:
                # Isolated spelling fragments can start with a continuation mark.
                q=self.syn.create_audio_query(text,who)
        else:
            q=self.syn.create_audio_query(text,who)
        q.speed_scale=.92 if pattern is None else .89
        q.pre_phoneme_length=.085
        q.post_phoneme_length=.115
        for phrase in q.accent_phrases:
            if isinstance(phrase.pause_mora,dict):
                from voicevox_core import Mora
                phrase.pause_mora=Mora(**phrase.pause_mora)
            if phrase.pause_mora:
                phrase.pause_mora.vowel_length=max(.20,min(.38,phrase.pause_mora.vowel_length))
            for m in phrase.moras:
                if m.pitch and m.vowel in 'aiueo':
                    m.vowel_length=max(m.vowel_length,.05 if pattern is None else .078)
        moras=[m for a in q.accent_phrases for m in a.moras]
        if text.startswith('いいえ') and len(moras)>=3:
            # /iːe/ has three timing units. Preserve the connected long vowel
            # and let the final e have a full vowel nucleus, without a glottal stop.
            assert [m.vowel for m in moras[:3]]==['i','i','e']
            base=sum(m.pitch for m in moras[:3])/3
            for m,offset,duration in zip(moras,(-.115,.075,.039),(.135,.146,.184)):
                m.pitch=base+offset
                m.vowel_length=duration
            if q.accent_phrases[0].pause_mora:q.accent_phrases[0].pause_mora.vowel_length=.315
        elif pattern and len(pattern)==len(moras):
            # Only guide voiced moras. Unvoiced /i/ and /u/ remain unvoiced.
            voiced=[m.pitch for m in moras if m.pitch]
            if voiced:
                base=sum(voiced)/len(voiced)
                for m,mark in zip(moras,pattern):
                    if m.pitch:m.pitch=base+(.1 if mark=='H' else -.105)+.22*(m.pitch-base)
        return q

    def render(self,spec):
        file=self.cache/(digest(spec)+'.mp3')
        if file.exists():return file.read_bytes()
        chunks=[]
        for turn in spec:
            q=self.query(*turn)
            data=self.syn.synthesis(q,turn[0],enable_interrogative_upspeak=True)
            with wave.open(io.BytesIO(data),'rb') as w:
                assert w.getnchannels()==1 and w.getframerate()==24000 and w.getsampwidth()==2
                y=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype('float32')
            if chunks:chunks.append(np.zeros(4800,'float32'))
            peak=np.max(np.abs(y))
            if peak<50:raise ValueError('Silent utterance')
            chunks.append(y*(28200/peak))
        enc=lameenc.Encoder()
        enc.set_bit_rate(56)
        enc.set_in_sample_rate(24000)
        enc.set_channels(1)
        enc.set_quality(3)
        data=enc.encode(np.concatenate(chunks).astype('<i2').tobytes())+enc.flush()
        temp=file.with_suffix(f".{os.getpid()}.tmp")
        temp.write_bytes(data)
        temp.replace(file)
        return data
