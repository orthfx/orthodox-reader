export interface BibleBook {
  slug: string;
  name: string;
  chaptersAvailable: number[];
  totalChapters: number;
}

export interface BibleData {
  oldTestament: BibleBook[];
  newTestament: BibleBook[];
}

// Books in biblical order - all 66 canonical books
export const bibleBooks: BibleData = {
  oldTestament: [
    // Law (Torah/Pentateuch)
    { slug: "genesis", name: "Genesis", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50], totalChapters: 50 },
    { slug: "exodus", name: "Exodus", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40], totalChapters: 40 },
    { slug: "leviticus", name: "Leviticus", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27], totalChapters: 27 },
    { slug: "numbers", name: "Numbers", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36], totalChapters: 36 },
    { slug: "deuteronomy", name: "Deuteronomy", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34], totalChapters: 34 },
    // Historical Books
    { slug: "joshua", name: "Joshua", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24], totalChapters: 24 },
    { slug: "judges", name: "Judges", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21], totalChapters: 21 },
    { slug: "ruth", name: "Ruth", chaptersAvailable: [1,2,3,4], totalChapters: 4 },
    { slug: "1-samuel", name: "1 Samuel", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31], totalChapters: 31 },
    { slug: "2-samuel", name: "2 Samuel", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24], totalChapters: 24 },
    { slug: "1-kings", name: "1 Kings", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22], totalChapters: 22 },
    { slug: "2-kings", name: "2 Kings", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25], totalChapters: 25 },
    { slug: "1-chronicles", name: "1 Chronicles", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29], totalChapters: 29 },
    { slug: "2-chronicles", name: "2 Chronicles", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36], totalChapters: 36 },
    { slug: "ezra", name: "Ezra", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10], totalChapters: 10 },
    { slug: "nehemiah", name: "Nehemiah", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13], totalChapters: 13 },
    { slug: "tobit", name: "Tobit", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14], totalChapters: 14 },
    { slug: "judith", name: "Judith", chaptersAvailable: [], totalChapters: 16 },
    { slug: "esther", name: "Esther", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10], totalChapters: 10 },
    { slug: "1-maccabees", name: "1 Maccabees", chaptersAvailable: [], totalChapters: 16 },
    { slug: "2-maccabees", name: "2 Maccabees", chaptersAvailable: [], totalChapters: 15 },
    // Wisdom Books
    { slug: "job", name: "Job", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42], totalChapters: 42 },
    { slug: "psalm", name: "Psalms", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150], totalChapters: 150 },
    { slug: "proverbs", name: "Proverbs", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31], totalChapters: 31 },
    { slug: "ecclesiastes", name: "Ecclesiastes", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12], totalChapters: 12 },
    { slug: "song-of-solomon", name: "Song of Solomon", chaptersAvailable: [1,2,3,4,5,6,7,8], totalChapters: 8 },
    { slug: "wisdom-of-solomon", name: "Wisdom of Solomon", chaptersAvailable: [], totalChapters: 19 },
    { slug: "wisdom-of-sirach", name: "Wisdom of Sirach", chaptersAvailable: [], totalChapters: 51 },
    // Major Prophets
    { slug: "isaiah", name: "Isaiah", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66], totalChapters: 66 },
    { slug: "jeremiah", name: "Jeremiah", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52], totalChapters: 52 },
    { slug: "lamentations", name: "Lamentations", chaptersAvailable: [1,2,3,4,5], totalChapters: 5 },
    { slug: "baruch", name: "Baruch", chaptersAvailable: [], totalChapters: 6 },
    { slug: "ezekiel", name: "Ezekiel", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48], totalChapters: 48 },
    { slug: "daniel", name: "Daniel", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12], totalChapters: 12 },
    // Minor Prophets
    { slug: "hosea", name: "Hosea", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14], totalChapters: 14 },
    { slug: "joel", name: "Joel", chaptersAvailable: [1,2,3], totalChapters: 3 },
    { slug: "amos", name: "Amos", chaptersAvailable: [1,2,3,4,5,6,7,8,9], totalChapters: 9 },
    { slug: "obadiah", name: "Obadiah", chaptersAvailable: [1], totalChapters: 1 },
    { slug: "jonah", name: "Jonah", chaptersAvailable: [1,2,3,4], totalChapters: 4 },
    { slug: "micah", name: "Micah", chaptersAvailable: [1,2,3,4,5,6,7], totalChapters: 7 },
    { slug: "nahum", name: "Nahum", chaptersAvailable: [1,2,3], totalChapters: 3 },
    { slug: "habakkuk", name: "Habakkuk", chaptersAvailable: [1,2,3], totalChapters: 3 },
    { slug: "zephaniah", name: "Zephaniah", chaptersAvailable: [1,2,3], totalChapters: 3 },
    { slug: "haggai", name: "Haggai", chaptersAvailable: [1,2], totalChapters: 2 },
    { slug: "zechariah", name: "Zechariah", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14], totalChapters: 14 },
    { slug: "malachi", name: "Malachi", chaptersAvailable: [1,2,3,4], totalChapters: 4 }
  ],
  newTestament: [
    // Gospels
    { slug: "matthew", name: "Matthew", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28], totalChapters: 28 },
    { slug: "mark", name: "Mark", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16], totalChapters: 16 },
    { slug: "luke", name: "Luke", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24], totalChapters: 24 },
    { slug: "john", name: "John", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21], totalChapters: 21 },
    // History
    { slug: "acts", name: "Acts", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28], totalChapters: 28 },
    // Pauline Epistles
    { slug: "romans", name: "Romans", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16], totalChapters: 16 },
    { slug: "1-corinthians", name: "1 Corinthians", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16], totalChapters: 16 },
    { slug: "2-corinthians", name: "2 Corinthians", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13], totalChapters: 13 },
    { slug: "galatians", name: "Galatians", chaptersAvailable: [1,2,3,4,5,6], totalChapters: 6 },
    { slug: "ephesians", name: "Ephesians", chaptersAvailable: [1,2,3,4,5,6], totalChapters: 6 },
    { slug: "philippians", name: "Philippians", chaptersAvailable: [1,2,3,4], totalChapters: 4 },
    { slug: "colossians", name: "Colossians", chaptersAvailable: [1,2,3,4], totalChapters: 4 },
    { slug: "1-thessalonians", name: "1 Thessalonians", chaptersAvailable: [1,2,3,4,5], totalChapters: 5 },
    { slug: "2-thessalonians", name: "2 Thessalonians", chaptersAvailable: [1,2,3], totalChapters: 3 },
    { slug: "1-timothy", name: "1 Timothy", chaptersAvailable: [1,2,3,4,5,6], totalChapters: 6 },
    { slug: "2-timothy", name: "2 Timothy", chaptersAvailable: [1,2,3,4], totalChapters: 4 },
    { slug: "titus", name: "Titus", chaptersAvailable: [1,2,3], totalChapters: 3 },
    { slug: "philemon", name: "Philemon", chaptersAvailable: [], totalChapters: 1 },
    // General Epistles
    { slug: "hebrews", name: "Hebrews", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13], totalChapters: 13 },
    { slug: "james", name: "James", chaptersAvailable: [1,2,3,4,5], totalChapters: 5 },
    { slug: "1-peter", name: "1 Peter", chaptersAvailable: [1,2,3,4,5], totalChapters: 5 },
    { slug: "2-peter", name: "2 Peter", chaptersAvailable: [1,2,3], totalChapters: 3 },
    { slug: "1-john", name: "1 John", chaptersAvailable: [1,2,3,4,5], totalChapters: 5 },
    { slug: "2-john", name: "2 John", chaptersAvailable: [1], totalChapters: 1 },
    { slug: "3-john", name: "3 John", chaptersAvailable: [1], totalChapters: 1 },
    { slug: "jude", name: "Jude", chaptersAvailable: [1], totalChapters: 1 },
    // Apocalypse
    { slug: "revelation", name: "Revelation", chaptersAvailable: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22], totalChapters: 22 }
  ]
};

// Note: Hebrews is in the bible-data/old-testament folder but moved to New Testament here
// Books with summary.mdx only (no chapters): Baruch, Judith, Wisdom of Sirach, Wisdom of Solomon

export function getBook(testament: 'old' | 'new', slug: string): BibleBook | undefined {
  const books = testament === 'old' ? bibleBooks.oldTestament : bibleBooks.newTestament;
  return books.find(book => book.slug === slug);
}

export function getAllBooks(): BibleBook[] {
  return [...bibleBooks.oldTestament, ...bibleBooks.newTestament];
}
