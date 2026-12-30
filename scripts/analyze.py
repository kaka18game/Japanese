"""Build Japanese study units. Run from the repository root with SudachiPy and sudachidict_core."""
import json, re, sys, subprocess
from pathlib import Path
from sudachipy import dictionary
from collections import Counter, defaultdict

src = Path(sys.argv[1])
lesson = json.loads(subprocess.check_output(['node','-e',"""
global.window=global;for(const name of ['data','library','grammar'])require('./app/'+name)
const {words,sentences}=FI_DATA.pack
console.log(JSON.stringify({words,lines:[...words.map(w=>w.example.fi),...sentences.map(s=>s.fiText),
...JA_GRAMMAR.flatMap(g=>(g.examples||[]).map(e=>e.ja)),...FI_LIBRARY.chapters.flatMap(c=>c.texts.flatMap(t=>t.lines.flatMap(l=>[l.text,l.spoken])))].filter(Boolean)}))"""]))
def hira(s): return ''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s)
lex=defaultdict(list)
for w in lesson['words']: lex[w['lemma']].append((hira(w['reading']),w['senses'][0]['zh']))
for l in range(5,0,-1):
 for w in json.load(open(src/f'n{l}.json')):
  if w['word'] and w['zh']:lex[w['word']].append((hira(w['reading']),'、'.join(w['zh'][:3])))
for k,v in json.load(open(sys.argv[2])).items():
 m=re.match(r'[（(]([ぁ-ヿー]+)[）)]',v)
 z=re.sub(r'^([（(][^）)]+[）)]|[⓪①-⑳\s]|【[^】]+】)+','',v)
 if z and len(z)<60: lex[k].append((hira(m[1]) if m else '',z))
tok=dictionary.Dictionary().tokenizer()
pos=dict(zip('名詞 代名詞 動詞 形容詞 形状詞 助動詞 助詞 連体詞 感動詞 接続詞 副詞 接頭辞 接尾辞'.split(),'名词 代词 动词 い形容词 な形容词 助动词 助词 连体词 感叹词 接续词 副词 前缀 后缀'.split()))
common={'一杯':'一杯（饮品的量）','くださる':'给我（敬语）','する':'做','いる':'在，有（人或动物）','ある':'有，在（事物）','なる':'变成，成为','こと':'事情，也可把动作变成名词','もの':'东西，事物','これ':'这个','それ':'那个','そう':'那样','この':'这个，后面接名词','その':'那个，后面接名词','あの':'那边的，那个','どう':'怎样','何':'什么','何時':'几点','お茶':'茶','毎朝':'每天早上','一緒':'一起','朝ご飯':'早饭','入れる':'放入，加入','足りる':'足够','寝る':'睡觉','待つ':'等待','来る':'来','みる':'看，试着','いく':'去','くる':'来','たち':'表示复数','さん':'称呼他人的敬称','なさい':'请做……，用于嘱咐或指示','です':'礼貌地陈述或判断','だ':'简体判断','ます':'表示礼貌','ない':'否定','ほしい':'想要','たい':'想……','ん':'补充说明','私':'我','読み方':'读法'}
common.update({'ら':'表示一群人或同类事物','私たち':'我们','スマホ':'智能手机','ござる':'有，在（郑重说法）','いただける':'能得到，承蒙','しれる':'可知','やめる':'停止，放弃','なし':'没有','時半':'点半','ドル':'美元','日':'日，天','子供たち':'孩子们','さ':'表示程度或性质','箱':'箱子','お願い':'请求，拜托','なくす':'弄丢，消除','出来る':'能，会，完成','まま':'保持原状','なくなる':'没有了，消失','度':'次，度','もらえる':'能收到，能得到','一番':'最，第一','みたい':'好像，像……一样','マイル':'英里','ごろ':'左右，大约','らしい':'似乎，像……','にくい':'难以……','フランス語':'法语','どおり':'按照……','お前':'你（对熟人或不客气的说法）','ポンド':'磅，英镑','何時間':'几个小时','おじ':'叔伯，舅舅','あげる':'给','どうぞ':'请，请用','すみません':'对不起，劳驾','いただく':'接受，领受','だろう':'大概……吧','ので':'因为……','いらっしゃる':'来、去、在的尊敬语'})
notwords={'補助記号','空白','記号'}
num={'一つ':'ひとつ','二つ':'ふたつ','三つ':'みっつ','四つ':'よっつ','五つ':'いつつ','六つ':'むっつ','七つ':'ななつ','八つ':'やっつ','九つ':'ここのつ','一人':'ひとり','二人':'ふたり','三人':'さんにん','四人':'よにん','一時':'いちじ','四時':'よじ','七時':'しちじ','九時':'くじ','一分':'いっぷん','三分':'さんぷん','四分':'よんぷん','六分':'ろっぷん','八分':'はっぷん','十分':'じゅっぷん','一本':'いっぽん','三本':'さんぼん','六本':'ろっぽん','八本':'はっぽん'}
def parts(t):
 return [[w.surface(),w.dictionary_form(),w.normalized_form(),hira(w.reading_form()),*w.part_of_speech()] for w in tok.tokenize(t)]
missing=Counter()
fallback=dict(x.split(' ',1) for x in Path('data/example-glosses.txt').read_text().splitlines())
phrases={'について':('について','复合助词','关于……，引出谈论或研究的对象'),
 'まもなく':('まもなく','副词','马上，不久'),
 'おじいさん':('おじいさん','名词','爷爷，老爷爷'),
 'おばあさん':('おばあさん','名词','奶奶，老奶奶'),
 'すみません':('すみません','惯用语','对不起，劳驾。也可用来向陌生人搭话。'),
 'おはようございます':('おはようございます','惯用语','早上好（礼貌用语）'),
 'ありがとうございます':('ありがとうございます','惯用语','谢谢您（礼貌用语）'),
 'こんにちは':('こんにちは','惯用语','你好，白天见面时打招呼'),
 '富士山':('ふじさん','地名','富士山'),
 '一昨日':('おととい','时间词','前天'),
 '一日中':('いちにちじゅう','时间词','一整天'),
 '今日中':('きょうじゅう','时间词','今天之内'),
 '一昨年':('おととし','名词','前年'),
 '気がつく':('きがつく','惯用语','注意到，察觉'),
 '何時ごろ':('なんじごろ','时间词','大约几点'),
 '私たち':('わたしたち','代词','我们'),
 '何人':('なんにん','数量词','几个人')}
num.update({'七月':'しちがつ','四月':'しがつ','九月':'くがつ'})
phrases.update({'部屋中':('へやじゅう','名词','整个房间，到处都是'),
 '七条':('しちじょう','地名','七条，这里指京都的七条站'),
 '七条駅':('しちじょうえき','车站','七条站，京都的京阪电车车站'),
 '錦市場':('にしきいちば','地名','京都的锦市场'),
 '10分':('じゅっぷん','时间词','十分钟'),
 '京阪電車':('けいはんでんしゃ','交通','连接京都和大阪等地的京阪电车')})
kyoto={l.split('|')[0].split(':')[-1] for l in Path('data/kyoto/story.txt').read_text().splitlines()}
kyoto.update(l.split('|')[-1] for l in Path('data/kyoto/story.txt').read_text().splitlines() if l.count('|')==3)
def joins(a,i):
 for j in range(min(len(a),i+5),i,-1):
  text=''.join(x[0] for x in a[i:j])
  if text in phrases:
   r,p,m=phrases[text]
   return [text,r,text,p,m,r,'',''],j

def units(t):
 a=parts(t); row=[];i=0
 while i<len(a):
  w=a[i];s,base,norm,r,p,sub,_,_,typ,conj=w
  phrase=joins(a,i)
  if phrase:
   term,i=phrase
   row.append(term)
   continue
  j=i+1
  if p in notwords and not re.search('[あ-んア-ン一-龥a-zA-Z0-9]',s):
   row.append([s]); i=j;continue
  kind=pos.get(p,p); literal=''
  following=a[j][0] if len(a)>j else ''
  if re.fullmatch('[a-zA-Zａ-ｚＡ-Ｚ]+',s):
   literal='字母或缩写'
   base=s
   r={'b':'びー','f':'えふ','r':'あーる','u':'ゆー','z':'ぜっと'}.get(r,r)
  if s in ('私','私達'):r={'私':'わたし','私達':'わたしたち'}[s]
  if s=='家' and (r=='や' and sub!='接尾辞' or '何十もの家' in t):r='いえ';literal='房屋，家'
  if s=='明日':r='あした';literal='明天（也可读あす）'
  if s=='日本':r='にほん';literal='日本（也可读にっぽん）'
  if s=='箱':r='はこ'
  if s=='今':r='いま';literal='现在'
  if s=='雨' and '一日中雨' in t:r='あめ';literal='雨'
  if s=='金':
   if '光るもの' in t or '銀の指輪' in t:r='きん';literal='黄金'
   else:r='かね';literal='钱，金钱'
  if s=='米' and re.search('食べ|値段|ご飯|水田|農家|常食',t):r='こめ';literal='大米'
  if s=='ビル' and ('おもちゃ' in t or 'ビルは彼' in t):literal='比尔（人名）'
  if s=='よく' and 'おもちゃ' in t:literal='经常'
  if s=='やさしい':literal='简单的' if '本' in t else '温柔的，和善的'
  if base=='行う' and s=='行っ' and not re.search('式|会議|調査|試験|工事|選挙|研究|実験|手術|練習|演説',t):r='いっ';base='行く'
  if s=='何':r='なに' if following in ('を','が','も','に','か','し','食べ','？','！') else r
  if s=='何時' and '何時も' not in t:r='なんじ'
  if s=='一杯' and 'ください' in t:kind='数量词';literal='一杯，说明饮品的量'
  if base=='高い' and re.search('かばん|値段|円|料金|物価|値|価格|高すぎて買',t):literal='贵，价格高'
  if s=='何時' and '何時も' in t:r='いつ';literal='何时'
  if s=='何時' and '何時も' not in t:literal='几点'
  if s=='ください' or s=='下さい':literal='请给我' if (i==0 or a[i-1][0] not in ('て','で')) else '请……'
  if s=='は' and p=='助詞':r='わ'
  if s=='へ' and p=='助詞':r='え'
  if s=='を' and p=='助詞':r='お'
  if s=='お' and following in ('茶','金','風呂','菓子','酒','湯','弁当','母','父','客','兄','姉','店','願い'):
   j+=1;base=norm=s+a[i+1][0];r+=a[i+1][3];kind='名词';p='名詞'
  if re.fullmatch(r'[一二三四五六七八九十百千万０-９0-9]+',s) and following in ('つ','時','分','人','本','枚','歳','回','年','月','円','個','冊','時間','匹','杯','週間'):
   j+=1;base=norm=s+a[i+1][0];kind='数量词';r=num.get(base,r+a[i+1][3])
   literal=('两' if s=='二' and a[i+1][0]=='つ' else s)+{'つ':'个','時':'点','分':'分钟','人':'人','本':'根或瓶','枚':'张','歳':'岁','回':'次','年':'年','月':'月','円':'日元','個':'个','冊':'册','時間':'小时','匹':'只','杯':'杯','週間':'周'}[a[i+1][0]]
  if p in ('動詞','形容詞','助動詞'):
   # Keep the lexical stem and its tense/polarity together. Surface pieces are retained.
   if j+1<len(a) and a[j][0] in ('て','で') and a[j+1][1] in ('いる','おく','しまう','ある','みる','くれる','もらう','あげる','くださる','いく','くる','来る','行く'):
    j+=2
   while j<len(a) and a[j][4]=='助動詞':
    if a[j][0] in ('で','な','なら','に','そう','よう','らしい') or (a[j][0]=='だ' and a[j][1]!='た' and not (p=='動詞' and a[j][8]=='助動詞-タ')):break
    j+=1
   if j<len(a) and a[j][0] in ('て','で','ば') and a[j][5]=='接続助詞':j+=1
   r+=''.join(x[3] for x in a[i+1:j])
  surface=''.join(x[0] for x in a[i:j])
  if s=='何時' and r=='なんじ': literal='几点'
  if s=='一日' and '一日中' in t:r='いちにち'
  if t in kyoto and s=='音':literal='声音，风铃等发出的响声'
  if s=='今日' and t.startswith('今日は'):r='きょう'
  if p=='助詞':base=s
  choices=lex[base] or lex[norm]
  if base==surface: baseRead=r
  else:
   baseRead=''.join(x[3] for x in parts(base))
   if base=='来る':baseRead='くる'
  if base=="行く" and surface.startswith("行っ"):baseRead="いく"
  entry=next((x for x in choices if x[0]==baseRead),None)
  if not entry and choices and (base!=surface or not choices[0][0]):entry=choices[0]
  meaning=literal or (common.get(base,'') if p!='助詞' else '') or (entry[1] if entry and p!='助詞' else '')
  if p=='動詞' and typ.startswith('五段'):kind='五段动词'
  if p=='動詞' and '一段' in typ:kind='一段动词'
  if t in kyoto:
   meaning={'春':'小春（人名）','蓮':'小莲（人名）','美咲':'美咲（人名）','京都駅':'京都站','京都':'京都','鴨川':'鸭川，流经京都市区的河流','東山':'东山，京都的地名','東京':'东京','大阪':'大阪','方':'方向' if r=='ほう' else '人（尊称）','知らせる':'告知，通知'}.get(base,meaning)
   if base in ['春','蓮','美咲']:kind='人名'
  if sub=='固有名詞' and not meaning:meaning='专有名词'
  if sub=='数詞' and not meaning:meaning='数字'
  if not meaning and p not in ('助詞','助動詞'):meaning=fallback.get(base,'')
  if not meaning and p not in ('助詞','助動詞'):missing[base]+=1
  split='＋'.join(x[0] for x in a[i:j]) if j>i+1 and p in ('動詞','形容詞','助動詞') else ''
  row.append([surface,r,base,kind,meaning,baseRead,split,sub if p=='助詞' else ''])
  i=j
 assert ''.join(w[0] for w in row)==t,t
 return row
records={t:units(t) for t in dict.fromkeys(lesson['lines'])}
print(len(records),len(missing),sum(missing.values()),missing.most_common(55))
Path('app/segments.js').write_text('// Sudachi and Japanese lexicons, see CREDITS.md\nwindow.JA_SEGMENTS='+json.dumps(records,ensure_ascii=False,separators=(',',':'))+';\n')
