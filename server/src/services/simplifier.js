// Rule-based plain-language engine.
//
// Works on English and Croatian text (each has its own word table). It does not translate between them.
//
// This is NOT artificial intelligence and it does not understand the text. It does three simple things:
//   1. swaps hard words and phrases for plainer ones from a fixed table,
//   2. splits very long sentences at semicolons,
//   3. flags sentences it cannot make safe (vague words, rules defined elsewhere, very long sentences,
//      text that is not English) so the reader is told to check the original.
// The confidence number is an estimate from sentence length and unclear wording, not a measured accuracy.
// Sample documents in the seed file were rewritten by hand instead of by this engine.

// Order matters: longer phrases first.
const PHRASES = [
  [/\bshall be deemed (?:to be )?/gi, 'is treated as '],
  [/\bat (?:its|his or her|his|her|their) sole discretion\b/gi, 'as it chooses'],
  [/\bnotwithstanding\b/gi, 'despite'],
  [/\bin the event that\b/gi, 'if'],
  [/\bin the event of\b/gi, 'if there is'],
  [/\bin accordance with\b/gi, 'following'],
  [/\bpursuant to\b/gi, 'under'],
  [/\bprior to\b/gi, 'before'],
  [/\bsubsequent to\b/gi, 'after'],
  [/\bwith respect to\b/gi, 'about'],
  [/\bin respect of\b/gi, 'about'],
  [/\bwith regard to\b/gi, 'about'],
  [/\bfor the purposes? of\b/gi, 'to'],
  [/\bon or before\b/gi, 'by'],
  [/\bno later than\b/gi, 'by'],
  [/\bnot later than\b/gi, 'by'],
  [/\bnot less than\b/gi, 'at least'],
  [/\bnot more than\b/gi, 'at most'],
  [/\bthe expiration of\b/gi, 'the end of'],
  [/\bexpiration\b/gi, 'end'],
  [/\bis required to\b/gi, 'must'],
  [/\bare required to\b/gi, 'must'],
  [/\bis obliged to\b/gi, 'must'],
  [/\bshall\b/gi, 'must'],
  [/\bupon\s+(reasonable|written|prior|due)\s+notice\b/gi, 'after $1 notice is given'],
  [/\bupon\b/gi, 'when'],
  [/\bremit\b/gi, 'pay'],
  [/\bcommence\b/gi, 'start'],
  [/\bterminate\b/gi, 'end'],
  [/\bendeavou?r\b/gi, 'try'],
  [/\bfurnish\b/gi, 'give'],
  [/\benclose\b/gi, 'attach'],
  [/\bsubmit(?:ted)?\b/gi, (m) => (m.toLowerCase() === 'submit' ? 'hand in' : 'handed in')],
  [/\bshall result in\b/gi, 'leads to'],
  [/\bthereof\b/gi, 'of it'],
  [/\bhereby\b/gi, ''],
  [/\bsufficient\b/gi, 'enough'],
  [/\bapproximately\b/gi, 'about'],
  [/\bcommensurate\b/gi, 'matching'],
  [/\bdwelling\b/gi, 'home'],
  [/\bpremises\b/gi, 'property'],
  [/\bsupplement\b/gi, 'add to'],
  [/\bdismissed\b/gi, 'dismissed (turned down without being looked at)']
];

// Words and phrases that make a sentence unsafe to explain automatically.
const VAGUE = [
  [/\breasonable\b/i, '“reasonable” is not defined, so the real limit is unclear.'],
  [/\bappropriate\b/i, '“appropriate” is not defined, so what counts is unclear.'],
  [/\bother purposes\b/i, '“other purposes” is open-ended.'],
  [/\bfrom time to time\b/i, '“from time to time” does not say how often.'],
  [/\bas soon as (?:possible|practicable)\b/i, 'The deadline is not a fixed number of days.'],
  [/\bpromptly\b/i, '“promptly” is not a fixed number of days.'],
  [/\b(?:determined|prescribed|set|laid down|specified) (?:by|in) (?:a |the )?(?:regulation|ordinance|decree|law|act|rules?)\b/i, 'The rule or amount is set in a different text that can change. Check the current version.'],
  [/\bas (?:may be )?(?:deemed|determined) (?:necessary|appropriate|fit)\b/i, 'The text lets one side decide without limits.'],
  [/\bincluding but not limited to\b/i, 'The list is not complete.'],
  [/\bindemnif|\bhold harmless\b|\bwaive[sd]?\b|\bwaiver\b|\bliable\b|\bliability\b/i, 'This is about legal responsibility. Ask a professional.']
];


// ---- Croatian ----
// Croatian words change their ending with the case, so only forms that are safe to swap are listed.
const word = (source, flags = 'iu') => new RegExp(`(?<![\\p{L}])(?:${source})(?![\\p{L}])`, flags);
const phrase = (source) => word(source, 'giu');

const PHRASES_HR = [
  [phrase('u skladu s(?:a)?'), 'prema'],
  [phrase('sukladno'), 'prema'],
  [phrase('temeljem'), 'prema'],
  [phrase('na temelju'), 'prema'],
  [phrase('odnosno'), 'ili'],
  [phrase('putem'), 'preko'],
  [phrase('(?:je )?dužan|(?:je )?dužna|(?:je )?dužno'), 'mora'],
  [phrase('(?:su )?dužni|(?:su )?dužne'), 'moraju'],
  [phrase('(?:se )?obvezuje(?: se)?|(?:se )?obavezuje(?: se)?'), 'mora'],
  [phrase('(?:se )?obvezuju(?: se)?|(?:se )?obavezuju(?: se)?'), 'moraju'],
  [phrase('zakonsku zateznu kamatu'), 'kamatu za kašnjenje koju određuje zakon'],
  [phrase('podmirivati'), 'plaćati'],
  [phrase('podmiriti'), 'platiti'],
  [phrase('obračunati'), 'izračunati'],
  [phrase('raskinuti'), 'prekinuti'],
  [phrase('pobija'), 'osporava'],
  [phrase('podnosi se|se podnosi'), 'se predaje'],
  [phrase('iznosi'), 'je'],
  [phrase('omogućiti'), 'dopustiti'],
  [phrase('poduzeti'), 'napraviti'],
  [phrase('u svrhu'), 'zbog'],
  [phrase('prije isteka'), 'prije kraja'],
  [phrase('istekom'), 'krajem']
];

const VAGUE_HR = [
  [word('primjeren\\p{L}*|razuman\\p{L}*'), '„Primjeren” ili „razuman” rok nije određen, pa stvarna granica nije jasna.'],
  [word('prema potrebi|po vlastitom nahođenju|po svojoj ocjeni'), 'Tekst dopušta jednoj strani da odlučuje bez jasnih granica.'],
  [word('u druge svrhe|u ostale svrhe'), '„Druge svrhe” nisu navedene.'],
  [word('od vremena do vremena'), 'Tekst ne kaže koliko često.'],
  [word('bez odgode|što prije|u najkraćem roku'), 'Rok nije određen brojem dana.'],
  [word('propisan\\p{L}*\\s+(?:zakonom|pravilnikom|uredbom)|određen\\p{L}*\\s+(?:zakonom|pravilnikom|uredbom)|u skladu sa zakonom'), 'Pravilo ili iznos određuje drugi propis koji se može promijeniti. Provjerite važeću verziju.'],
  [word('zakonsk\\p{L}*\\s+zatezn\\p{L}*\\s+kamat\\p{L}*'), 'Stopa kamate određena je zakonom i nije navedena u tekstu. Provjerite trenutnu stopu.'],
  [word('uključujući, ali ne ograničavajući se'), 'Popis nije potpun.'],
  [word('odgovara|odgovoran\\p{L}*|odgovornost\\p{L}*|naknad\\p{L}* štete|šteta|štetu'), 'Ovo se tiče pravne odgovornosti. Pitajte stručnjaka.']
];

const MUST_HR = word('se obvezuje|se obavezuje|se obvezuju|se obavezuju|se podnosi|podnosi se|dužan|dužna|dužni|dužno|mora|moraju|obvezuje se|obavezuje se|obvezuju se|obavezuju se|potrebno je|treba');
const CAN_HR = word('može|mogu|ima pravo|imaju pravo|ovlašten\\p{L}*|smije|smiju');
const DEADLINES_HR = [
  /(?<![\p{L}])u roku od\s+[\p{L}\d]+(?:\s+\d+)?\s+(?:dana|dan|tjedan|tjedna|tjedana|mjesec|mjeseca|mjeseci|godinu|godine|godina)(?:\s+(?:od|nakon|prije)\s+[^,;.]{1,50})?/iu,
  /(?<![\p{L}])do\s+[\p{L}\d]+\s+dana\s+u\s+mjesecu/iu,
  /(?<![\p{L}])najkasnije\s+[^,;.]{1,40}/iu,
  /(?<![\p{L}])najmanje\s+[\p{L}\d]+\s+(?:dana|dan|tjedana|mjeseci)[^,;.]{0,40}?(?=[,;.]|$)/iu
];
const CONSEQUENCE_HR = /(?<![\p{L}])(?:u protivnom|u suprotnom|inače)\s*[,:]?\s*([^.;]{5,140})/iu;

const HR_MARKERS = new Set(['je', 'se', 'su', 'da', 'u', 'na', 'od', 'do', 'za', 'će', 'koji', 'koja', 'koje', 'mora', 'može', 'ima', 'rok', 'ili', 'i', 'ne', 'po', 'uz', 'kao', 'biti', 'ako', 'nije', 'dužan', 'dužni', 'ovog', 'ovom', 'rješenja', 'dana', 'mjesečno', 'mjesecu']);

const ENGLISH_WORDS = new Set(['the', 'of', 'and', 'to', 'in', 'is', 'be', 'for', 'shall', 'must', 'that', 'with', 'or', 'by', 'any', 'this', 'are', 'you', 'your', 'not', 'may', 'will', 'we', 'it', 'has', 'have']);

const NUMBER_WORDS = '(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|sixty|ninety|hundred)(?:-[a-z]+)?';

export function wordCount(text) {
  return text.split(/\s+/u).filter(Boolean).length;
}

// Returns 'en', 'hr' or null (anything else, for example Cyrillic or another language).
export function detectLanguage(text) {
  const tokens = text.toLowerCase().match(/[\p{L}']+/gu) ?? [];
  if (tokens.length === 0) return null;
  const latin = tokens.filter((token) => /^[\p{Script=Latin}']+$/u.test(token));
  if (latin.length / tokens.length < 0.85) return null;
  const english = latin.filter((token) => ENGLISH_WORDS.has(token)).length;
  const croatian = latin.filter((token) => HR_MARKERS.has(token)).length + latin.filter((token) => /[čćđšž]/.test(token)).length;
  const needed = tokens.length < 6 ? 1 : 2;
  if (english >= needed && english >= croatian) return 'en';
  if (croatian >= needed) return 'hr';
  return null;
}

function capitalise(text) {
  return text.replace(/^([^\p{L}]*)(\p{Ll})/u, (_, lead, letter) => lead + letter.toUpperCase());
}

// "sixty (60) days" -> "60 days"; "five percent (5%)" -> "5%"; "fifth (5th)" -> "5th"
export function simplifyNumbers(text) {
  return text
    .replace(new RegExp(`\\b${NUMBER_WORDS}\\s+percent\\s+\\((\\d+)%\\)`, 'gi'), '$1%')
    .replace(/(?<![\p{L}])[\p{L}-]+\s+\((\d+(?:st|nd|rd|th|\.)?)\)/gu, '$1');
}

function swapPhrases(text, table = PHRASES) {
  let result = simplifyNumbers(text);
  let swaps = 0;
  for (const [pattern, replacement] of table) {
    result = result.replace(pattern, (...args) => {
      swaps += 1;
      if (typeof replacement === 'function') return replacement(args[0]);
      return replacement.replace(/\$(\d)/g, (_, n) => args[Number(n)] ?? '');
    });
  }
  result = result.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:])/g, '$1').trim();
  return { text: result, swaps };
}

export function simplifySentence(original) {
  const source = original.normalize('NFC').trim();
  const language = detectLanguage(source);
  if (!language) {
    return { plain: '', confidence: 0, status: 'skipped', reason: 'The rewrite engine works on English and Croatian text only, so this sentence was left as it is.' };
  }
  const hr = language === 'hr';
  const { text, swaps } = swapPhrases(source, hr ? PHRASES_HR : PHRASES);
  // Long sentences are cut at semicolons so each part can be read on its own.
  const plain = text.length && wordCount(text) > 30 && text.includes(';')
    ? text.split(/;\s+/u).map((part) => capitalise(part.replace(/[.;]+$/u, '')) + '.').join(' ')
    : capitalise(text);

  const reasons = (hr ? VAGUE_HR : VAGUE).filter(([pattern]) => pattern.test(source)).map(([, reason]) => reason);
  const words = wordCount(source);
  if (words > 45) reasons.push(hr ? 'Ovo je vrlo duga rečenica. Usporedite prepis s izvornikom.' : 'This is a very long sentence. Compare the rewrite with the original.');

  let confidence = 0.95 - Math.min(0.25, Math.max(0, words - 25) * 0.01) - (swaps === 0 && words > 20 ? 0.08 : 0);
  confidence = Math.max(0.3, Math.min(0.97, confidence));
  if (reasons.length) {
    confidence = Math.min(confidence, 0.72) - Math.min(0.15, 0.05 * (reasons.length - 1));
    return { plain, confidence: Math.max(0.3, Number(confidence.toFixed(2))), status: 'uncertain', reason: reasons.join(' ') };
  }
  return { plain, confidence: Number(confidence.toFixed(2)), status: 'match', reason: null };
}

const MUST = /\b(?:shall(?! be deemed)|must|is required to|are required to|is obliged to|obliged to|has to|have to|agrees? to|undertakes? to)\b/i;
const CAN = /\b(?:may(?! not)|is entitled to|are entitled to|has the right to|have the right to|can)\b/i;
const DEADLINES = [
  new RegExp(`\\b(?:within|in)\\s+(?:${NUMBER_WORDS}\\s+)?\\d*\\s*(?:calendar |working |business )?(?:days?|weeks?|months?|years?)(?:\\s+(?:of|after|from|before|prior to)\\s+[^,;.]{1,50})?`, 'i'),
  /\bat least\s+\d+\s+(?:days?|weeks?|months?)[^,;.]{0,60}?(?=[,;.]|$)/i,
  /\bby the\s+[^,;.]{1,30}?(?:day|month)[^,;.]{0,30}/i
];
const CONSEQUENCE = /\b(?:failing which|otherwise|absent such [a-z]+|failure to [^,;]+,|shall result in|will result in|leads to)\s*[,:]?\s*([^.;]{5,140})/i;

function shorten(text, max = 100) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max).replace(/\s+\S*$/u, '');
  return `${cut}…`;
}

// Looks at the original sentences (with their plain versions) and proposes a list of things to do or to know.
export function extractActions(sentences) {
  const items = [];
  for (const sentence of sentences) {
    if (items.length >= 12) break;
    const original = simplifyNumbers(sentence.original_text);
    const hr = detectLanguage(sentence.original_text) === 'hr';
    const plain = sentence.plain_text || swapPhrases(original, hr ? PHRASES_HR : PHRASES).text;
    const isMust = (hr ? MUST_HR : MUST).test(original);
    const isCan = !isMust && (hr ? CAN_HR : CAN).test(original);
    if (!isMust && !isCan) continue;
    let deadline = null;
    const swapped = swapPhrases(original, hr ? PHRASES_HR : PHRASES).text;
    for (const pattern of hr ? DEADLINES_HR : DEADLINES) {
      const match = swapped.match(pattern);
      if (match) { deadline = match[0].trim(); break; }
    }
    const found = original.match(hr ? CONSEQUENCE_HR : CONSEQUENCE);
    items.push({
      kind: isMust ? 'must' : 'can',
      title: shorten(plain.split(/(?<=[.!?])\s+/u)[0]),
      deadline,
      consequence: found ? capitalise(swapPhrases(found[1], hr ? PHRASES_HR : PHRASES).text.replace(/[.;]+$/u, '')) + '.' : null,
      source_ref: sentence.section_ref
    });
  }
  return items;
}
