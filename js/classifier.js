/* ============================================================
   Classifier — Mock AI keyword-based categorization
   ============================================================ */

const Classifier = (() => {

  // Category keyword dictionaries
  const CATEGORIES = {
    'Cybercrime': [
      'hacked', 'hacking', 'phishing', 'online', 'scam', 'scammed',
      'link', 'bank account', 'otp', 'malware', 'ransomware', 'virus',
      'cyber', 'dark web', 'data breach', 'identity theft online',
      'social media hack', 'email hack', 'password', 'unauthorized access'
    ],
    'Theft': [
      'stolen', 'theft', 'robbery', 'robbed', 'snatched', 'thief',
      'broke in', 'break-in', 'burglary', 'burglar', 'shoplifting',
      'pickpocket', 'looted', 'loot', 'mugged', 'mugging',
      'car theft', 'bike theft', 'stole'
    ],
    'Fraud': [
      'cheated', 'money transaction', 'fraud', 'fraudulent',
      'fake identity', 'forgery', 'forged', 'counterfeit',
      'embezzlement', 'ponzi', 'pyramid scheme', 'scam call',
      'impersonation', 'con artist', 'defrauded', 'false promise'
    ],
    'Traffic Violation': [
      'signal', 'accident', 'speeding', 'helmet', 'parking',
      'fine', 'traffic', 'red light', 'drunk driving', 'rash driving',
      'hit and run', 'license', 'over speed', 'wrong side',
      'zebra crossing', 'seat belt', 'traffic jam'
    ],
    'Harassment': [
      'stalking', 'stalked', 'harassment', 'harassed', 'abuse',
      'abused', 'threatened', 'threatening', 'bullying', 'bullied',
      'intimidation', 'intimidated', 'domestic violence',
      'sexual harassment', 'eve teasing', 'molestation', 'blackmail'
    ],
    'Missing Person': [
      'missing', 'lost', 'whereabouts', 'disappeared', 'ran away',
      'runaway', 'kidnapped', 'kidnapping', 'abducted', 'abduction',
      'not returned', 'last seen', 'cannot find', 'untraceable'
    ],
  };

  // Common English stop words to filter out during tag extraction
  const STOP_WORDS = new Set([
    'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you',
    'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his',
    'himself', 'she', 'her', 'hers', 'herself', 'it', 'its', 'itself',
    'they', 'them', 'their', 'theirs', 'themselves', 'what', 'which',
    'who', 'whom', 'this', 'that', 'these', 'those', 'am', 'is', 'are',
    'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'having',
    'do', 'does', 'did', 'doing', 'a', 'an', 'the', 'and', 'but', 'if',
    'or', 'because', 'as', 'until', 'while', 'of', 'at', 'by', 'for',
    'with', 'about', 'against', 'between', 'through', 'during', 'before',
    'after', 'above', 'below', 'to', 'from', 'up', 'down', 'in', 'out',
    'on', 'off', 'over', 'under', 'again', 'further', 'then', 'once',
    'here', 'there', 'when', 'where', 'why', 'how', 'all', 'both',
    'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor',
    'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 's', 't',
    'can', 'will', 'just', 'don', 'should', 'now', 'also', 'would',
    'could', 'may', 'might', 'shall', 'get', 'got', 'want', 'went',
    'come', 'came', 'make', 'made', 'take', 'took', 'know', 'knew',
    'think', 'thought', 'tell', 'told', 'say', 'said', 'see', 'saw',
    'give', 'gave', 'back', 'been', 'into', 'near', 'since', 'like',
    'still', 'even', 'well', 'also', 'way', 'one', 'two', 'first',
    'last', 'long', 'great', 'little', 'much', 'many', 'every', 'day',
    'time', 'thing', 'people', 'person', 'year', 'good', 'new', 'old',
    'high', 'something', 'nothing', 'anything', 'everything', 'someone',
    'anyone', 'around', 'however', 'another', 'without', 'though',
    'while', 'whom', 'yet', 'already', 'always', 'never', 'sometimes',
    'often', 'before', 'after', 'right', 'left', 'look', 'looked',
    'asked', 'help', 'report', 'want', 'happened', 'been', 'going',
    'morning', 'evening', 'night', 'yesterday', 'today', 'tomorrow',
  ]);

  /**
   * Classify a complaint text.
   * Returns { category, confidence, tags }
   */
  function classify(text) {
    const lower = text.toLowerCase();
    const scores = {};

    for (const [category, keywords] of Object.entries(CATEGORIES)) {
      let matchCount = 0;
      for (const kw of keywords) {
        if (lower.includes(kw)) {
          matchCount++;
        }
      }
      if (matchCount > 0) {
        scores[category] = matchCount;
      }
    }

    // Find best category
    let bestCategory = 'Other Complaints';
    let bestScore = 0;
    for (const [cat, score] of Object.entries(scores)) {
      if (score > bestScore) {
        bestScore = score;
        bestCategory = cat;
      }
    }

    // Simulate confidence (70-98 range based on match density)
    const totalKeywords = CATEGORIES[bestCategory]
      ? CATEGORIES[bestCategory].length
      : 1;
    const rawConfidence = bestScore > 0
      ? Math.min(98, 70 + Math.round((bestScore / totalKeywords) * 100 * 0.28))
      : 50 + Math.floor(Math.random() * 20);

    // Extract tags
    const tags = extractTags(text, bestCategory);

    return {
      category: bestCategory,
      confidence: rawConfidence,
      tags,
    };
  }

  /**
   * Extract 3-5 relevant keywords/tags from text.
   */
  function extractTags(text, matchedCategory) {
    const lower = text.toLowerCase();
    const tags = [];

    // First, grab matched keywords from the winning category
    if (CATEGORIES[matchedCategory]) {
      for (const kw of CATEGORIES[matchedCategory]) {
        if (lower.includes(kw) && !tags.includes(kw)) {
          tags.push(kw);
          if (tags.length >= 3) break;
        }
      }
    }

    // Then add unique meaningful words from text
    const words = text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 3 && !STOP_WORDS.has(w));

    // Count word frequency
    const freq = {};
    words.forEach(w => { freq[w] = (freq[w] || 0) + 1; });

    // Sort by frequency and add top ones not already in tags
    const sorted = Object.entries(freq)
      .sort((a, b) => b[1] - a[1]);

    for (const [word] of sorted) {
      if (!tags.includes(word) && tags.length < 5) {
        tags.push(word);
      }
    }

    return tags.slice(0, 5);
  }

  /**
   * Async wrapper that simulates AI processing delay.
   * Returns a Promise that resolves with classification results.
   */
  function classifyAsync(text) {
    return new Promise((resolve) => {
      const delay = 1500 + Math.random() * 1500; // 1.5 – 3s
      setTimeout(() => {
        resolve(classify(text));
      }, delay);
    });
  }

  return {
    classify,
    classifyAsync,
    extractTags,
    CATEGORIES,
  };
})();
