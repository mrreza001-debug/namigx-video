// Facial expression library for cartoon characters (50 expressions) + automatic selection
// from the line's act, its text (Turkish keywords) and whether the character is speaking.

export type MouthType =
  | 'flat' | 'smallSmile' | 'smile' | 'grin' | 'laugh' | 'open' | 'oval' | 'frown' | 'wobble'
  | 'smirk' | 'clench' | 'scream' | 'yawn' | 'pout' | 'tight' | 'fakeSmile' | 'monster';
export type EyeType = 'normal' | 'wide' | 'half' | 'squint' | 'closedHappy' | 'closedSad' | 'closedCalm' | 'monster';

export type Expr = {
  brow: number;      // + = angry/down at the centre, - = worried/raised at the centre
  browY: number;     // vertical brow offset (negative = higher)
  eye: EyeType;
  pupil: number;     // pupil radius (base 10)
  look: [number, number]; // pupil offset x,y
  mouth: MouthType;
  open: number;      // base mouth opening 0..1 (speech adds to it)
  blush: number;     // 0..1
  tears?: boolean;
  sweat?: boolean;
  tremble?: number;  // px
  extra?: 'zzz' | 'vein' | 'sparkle' | 'question' | 'exclaim' | 'dots' | 'heart' | 'cloud';
  tint?: string;     // face tint (embarrassment, anger, sickness)
};

const E = (o: Partial<Expr>): Expr => ({brow: 0, browY: 0, eye: 'normal', pupil: 10, look: [0, 0], mouth: 'smallSmile', open: 0, blush: 0.25, ...o});

export const EXPRESSIONS: Record<string, Expr> = {
  neutral: E({mouth: 'flat'}),
  happiness: E({mouth: 'smile', blush: 0.4}),
  excitement: E({eye: 'wide', mouth: 'grin', open: 0.5, browY: -6, extra: 'sparkle', blush: 0.5}),
  laughter: E({eye: 'closedHappy', mouth: 'laugh', open: 0.8, blush: 0.6, browY: -4}),
  smallSmile: E({mouth: 'smallSmile', blush: 0.3}),
  sadness: E({brow: -12, browY: -4, eye: 'half', look: [0, 4], mouth: 'frown'}),
  disappointment: E({brow: -10, eye: 'half', look: [0, 6], mouth: 'tight', blush: 0}),
  crying: E({brow: -14, browY: -6, eye: 'closedSad', mouth: 'wobble', open: 0.4, tears: true, blush: 0.5}),
  fear: E({brow: -16, browY: -10, eye: 'wide', pupil: 5, mouth: 'clench', open: 0.3, sweat: true, tremble: 2.5, blush: 0}),
  surprise: E({browY: -14, eye: 'wide', pupil: 8, mouth: 'oval', open: 0.4, extra: 'exclaim'}),
  shock: E({browY: -16, eye: 'wide', pupil: 5, mouth: 'oval', open: 0.75, tremble: 1, blush: 0}),
  confusion: E({brow: 8, browY: -2, look: [4, -2], mouth: 'smirk', extra: 'question'}),
  curiosity: E({browY: -8, look: [6, -3], mouth: 'pout', extra: 'dots'}),
  anger: E({brow: 16, browY: 6, eye: 'squint', mouth: 'clench', open: 0.4, tint: '#ffc2a8', extra: 'vein', blush: 0}),
  frustration: E({brow: 12, browY: 4, eye: 'squint', mouth: 'tight', tint: '#ffd3bc', blush: 0}),
  nervousness: E({brow: -10, look: [-5, 0], mouth: 'wobble', sweat: true, tremble: 1.2}),
  embarrassment: E({brow: -8, eye: 'half', look: [-6, 4], mouth: 'wobble', blush: 1, tint: '#ffb3ad'}),
  shyness: E({brow: -6, eye: 'half', look: [-7, 5], mouth: 'smallSmile', blush: 0.9}),
  suspicion: E({brow: 10, eye: 'squint', look: [7, 0], mouth: 'tight'}),
  disbelief: E({brow: -6, browY: -10, eye: 'half', mouth: 'oval', open: 0.25}),
  sarcasm: E({brow: 6, eye: 'half', look: [6, -4], mouth: 'smirk'}),
  confidence: E({brow: 4, eye: 'half', mouth: 'smirk', blush: 0.3}),
  determination: E({brow: 12, browY: 2, eye: 'squint', mouth: 'tight'}),
  concentration: E({brow: 8, eye: 'squint', look: [0, 4], mouth: 'flat'}),
  thinking: E({brow: 5, look: [6, -6], mouth: 'pout', extra: 'dots'}),
  relief: E({brow: -6, eye: 'closedCalm', mouth: 'smile', blush: 0.4}),
  exhaustion: E({brow: -6, eye: 'half', look: [0, 6], mouth: 'open', open: 0.25, sweat: true}),
  boredom: E({eye: 'half', look: [-6, 2], mouth: 'flat'}),
  disgust: E({brow: 10, eye: 'squint', mouth: 'wobble', tint: '#e6efc4'}),
  jealousy: E({brow: 10, eye: 'squint', look: [8, 0], mouth: 'pout'}),
  pride: E({brow: 4, eye: 'closedCalm', mouth: 'smile', blush: 0.4, extra: 'sparkle'}),
  guilt: E({brow: -10, eye: 'half', look: [-4, 7], mouth: 'tight', blush: 0.4}),
  regret: E({brow: -12, eye: 'half', look: [0, 7], mouth: 'frown'}),
  worry: E({brow: -12, browY: -4, mouth: 'wobble', sweat: true}),
  panic: E({brow: -16, browY: -12, eye: 'wide', pupil: 4, mouth: 'scream', open: 0.8, sweat: true, tremble: 3, blush: 0}),
  amazement: E({browY: -12, eye: 'wide', mouth: 'oval', open: 0.5, extra: 'sparkle'}),
  calmness: E({eye: 'closedCalm', mouth: 'smallSmile'}),
  sleepiness: E({eye: 'closedCalm', mouth: 'yawn', open: 0.5, extra: 'zzz'}),
  playful: E({eye: 'closedHappy', mouth: 'grin', open: 0.3, blush: 0.5}),
  mischievous: E({brow: 8, eye: 'half', look: [5, 0], mouth: 'smirk', blush: 0.3}),
  awkwardSmile: E({brow: -8, mouth: 'fakeSmile', sweat: true, blush: 0.4}),
  fakeHappiness: E({brow: -4, eye: 'normal', pupil: 7, mouth: 'fakeSmile'}),
  serious: E({brow: 6, mouth: 'flat', blush: 0}),
  uncertainty: E({brow: -6, look: [-5, -3], mouth: 'smirk', extra: 'question'}),
  impatience: E({brow: 10, eye: 'half', look: [6, 0], mouth: 'tight', extra: 'cloud'}),
  shockedSilence: E({browY: -10, eye: 'wide', pupil: 4, mouth: 'flat'}),
  laughingClosedEyes: E({eye: 'closedHappy', mouth: 'laugh', open: 1, blush: 0.7, tears: true}),
  cryingSpeaking: E({brow: -14, eye: 'closedSad', mouth: 'wobble', open: 0.5, tears: true, blush: 0.5}),
  emotionalRelief: E({brow: -8, eye: 'closedSad', mouth: 'smile', tears: true, blush: 0.6}),
  conversational: E({mouth: 'smallSmile', open: 0.1}),
  // horror (story-required, used only when the script asks for it)
  monster: E({brow: 18, browY: 6, eye: 'monster', mouth: 'monster', open: 1, blush: 0}),
  love: E({eye: 'closedHappy', mouth: 'smile', blush: 0.9, extra: 'heart'}),
};

// act names used in scripts -> expression
const ACT_EXPR: Record<string, string> = {
  idle: 'neutral', talk: 'conversational', laugh: 'laughter', happy: 'happiness', cheer: 'excitement',
  smileAwkward: 'awkwardSmile', shock: 'shock', scared: 'fear', scary: 'monster', cry: 'crying', shy: 'shyness',
  sad: 'sadness', angry: 'anger', argue: 'anger', think: 'thinking', point: 'confidence', phone: 'conversational',
  walkIn: 'neutral', climb: 'determination', police: 'serious',
};

// Turkish keyword cues -> expression (checked in order; first match wins)
const CUES: [RegExp, string, string][] = [
  // [pattern, speaker expression, listener expression]
  [/kahkaha|gülmekten|katıla katıla/i, 'laughingClosedEyes', 'laughter'],
  [/ağlıyor|ağladı|gözyaş|hıçkır/i, 'cryingSpeaking', 'crying'],
  [/çığlık|panik|kaç(ın|tım|tı)\b|imdat/i, 'panic', 'fear'],
  [/kork|dehşet|titri|ürper/i, 'fear', 'fear'],
  [/bir anda|birden|aniden|inanamıyorum|olamaz/i, 'shock', 'surprise'],
  [/şaşır|vay|inanılmaz|hayret/i, 'amazement', 'surprise'],
  [/sinir|öfke|kızdı|bağır|kahretsin/i, 'anger', 'frustration'],
  [/utan|kıpkırmızı|mahcup/i, 'embarrassment', 'shyness'],
  [/pişman|keşke/i, 'regret', 'sadness'],
  [/özür|suçlu/i, 'guilt', 'serious'],
  [/endişe|merak etme|ya .* olursa/i, 'worry', 'worry'],
  [/şüphe|garip|tuhaf|bir terslik/i, 'suspicion', 'suspicion'],
  [/düşün|acaba|bilmiyorum/i, 'thinking', 'curiosity'],
  [/merak|ne olacak|sence/i, 'curiosity', 'curiosity'],
  [/yorgun|bitkin|nefes nefese/i, 'exhaustion', 'neutral'],
  [/uyku|esne|uyudu/i, 'sleepiness', 'calmness'],
  [/sıkıl|sıkıcı/i, 'boredom', 'boredom'],
  [/iğren|kokuyor|mide/i, 'disgust', 'disgust'],
  [/kıskan/i, 'jealousy', 'jealousy'],
  [/gurur|başardı|başardım|kazandım|kazandı/i, 'pride', 'happiness'],
  [/rahatla|oh be|neyse ki/i, 'relief', 'relief'],
  [/sevgi|aşk|seviyorum|sarıl/i, 'love', 'emotionalRelief'],
  [/mutlu|sevin|harika|süper|yaşasın/i, 'excitement', 'happiness'],
  [/komik|güldü|gülümse/i, 'playful', 'smallSmile'],
  [/üzgün|üzül|hüzün|yalnız/i, 'sadness', 'sadness'],
];

export const pickExpression = (act: string, text: string, speaking: boolean): string => {
  // an explicit expression name in the script always wins
  if (EXPRESSIONS[act]) return act;
  const base = ACT_EXPR[act] ?? 'neutral';
  // strong acts are deliberate story beats: keep them
  if (['scary', 'cry', 'scared', 'shock', 'laugh', 'angry', 'shy'].includes(act)) return base;
  for (const [re, sp, li] of CUES) if (re.test(text)) return speaking ? sp : li;
  return speaking && base === 'neutral' ? 'conversational' : base;
};
