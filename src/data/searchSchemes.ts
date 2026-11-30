import type { SchemeRecord } from '../../shared/schemes';

// Words that carry no meaning for matching (English, Hindi, Marathi).
const STOPWORDS = new Set([
  'i', 'am', 'is', 'are', 'a', 'an', 'the', 'of', 'for', 'to', 'in', 'on', 'with', 'and', 'or',
  'my', 'me', 'we', 'our', 'show', 'tell', 'give', 'find', 'want', 'need', 'about', 'any', 'all',
  'what', 'which', 'how', 'can', 'get', 'have', 'has', 'do', 'does', 'please', 'relevant',
  'scheme', 'schemes', 'yojana', 'annual', 'income', 'per', 'year', 'lakh', 'rupees', 'rs',
  'मैं', 'मेरे', 'मेरा', 'है', 'हैं', 'को', 'के', 'का', 'की', 'में', 'से', 'और', 'या', 'मुझे', 'योजना', 'योजनाएं', 'बताओ', 'दिखाओ',
  'मी', 'माझ्या', 'माझे', 'आहे', 'आहेत', 'ला', 'चा', 'ची', 'चे', 'आणि', 'किंवा', 'मला', 'योजना', 'सांगा', 'दाखवा',
]);

// Spoken words that point at a whole category even if no scheme text contains them.
const CATEGORY_HINTS: Record<string, string[]> = {
  farmers: ['farmer', 'farmers', 'farming', 'farm', 'crop', 'agriculture', 'kisan', 'किसान', 'खेती', 'शेतकरी', 'शेती', 'फसल', 'पीक'],
  housing: ['house', 'home', 'housing', 'tap', 'water', 'ghar', 'घर', 'मकान', 'पानी', 'नल', 'घरकुल', 'नळ'],
  women: ['woman', 'women', 'lady', 'ladki', 'bahin', 'girl', 'महिला', 'लाडकी', 'बहीण', 'स्त्री'],
  seniors: ['senior', 'old', 'elderly', 'pension', 'retired', 'वृद्ध', 'वरिष्ठ', 'पेंशन', 'पेन्शन', 'ज्येष्ठ'],
};

export function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w) && !/^\d+$/.test(w));
}

/**
 * Word-by-word search so a spoken sentence like "I am a farmer with an income of 1,50,000"
 * still finds the farmer schemes. Returns schemes sorted by relevance; empty query keeps all.
 */
export function searchSchemes<T extends SchemeRecord>(schemes: T[], query: string): T[] {
  const tokens = tokenize(query);
  if (!query.trim() || tokens.length === 0) return schemes;

  const scored = schemes.map((scheme) => {
    const haystack = [
      scheme.titleEnglish,
      scheme.titleHindi,
      scheme.titleMarathi,
      scheme.titleLocal,
      scheme.summary.en,
      scheme.summary.hi,
      scheme.summary.mr,
      ...scheme.keywords,
    ]
      .join(' ')
      .toLowerCase();

    const words = new Set(haystack.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean));
    const hasWord = (token: string) => {
      // Devanagari words carry long suffixes, so plain substring matching is right there.
      if (/[^\x00-\x7F]/.test(token)) return haystack.includes(token);
      for (const w of words) {
        if (w === token) return true;
        if (w.length >= 4 && token.length >= 4 && Math.abs(w.length - token.length) <= 2 &&
            (w.startsWith(token) || token.startsWith(w))) return true; // farmer/farmers
      }
      return false;
    };

    let score = 0;
    for (const token of tokens) {
      if (hasWord(token)) score += 2;
      if (scheme.keywords.some((kw) => kw.toLowerCase() === token)) score += 2;
      if (CATEGORY_HINTS[scheme.category]?.includes(token)) score += 3;
    }
    return { scheme, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((s) => s.scheme);
}
