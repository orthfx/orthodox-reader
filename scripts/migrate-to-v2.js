#!/usr/bin/env node

/**
 * Migration Script: MDX → JSON (V2 Format)
 *
 * Converts MDX scripture files to structured JSON format
 * with support for annotations, cross-references, and metadata.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.join(__dirname, "..");
const DATA_DIR = path.join(PROJECT_ROOT, "src", "data");
const OUTPUT_DIR = path.join(PROJECT_ROOT, "src", "data-v2");

// Inline book data (to avoid TypeScript import issues)
const BIBLE_BOOKS = {
  old: [
    { key: "genesis", name: "Genesis", chapters: 50 },
    { key: "exodus", name: "Exodus", chapters: 40 },
    { key: "leviticus", name: "Leviticus", chapters: 27 },
    { key: "numbers", name: "Numbers", chapters: 36 },
    { key: "deuteronomy", name: "Deuteronomy", chapters: 34 },
    { key: "joshua", name: "Joshua", chapters: 24 },
    { key: "judges", name: "Judges", chapters: 21 },
    { key: "ruth", name: "Ruth", chapters: 4 },
    { key: "1-samuel", name: "1 Samuel", chapters: 31 },
    { key: "2-samuel", name: "2 Samuel", chapters: 24 },
    { key: "1-kings", name: "1 Kings", chapters: 22 },
    { key: "2-kings", name: "2 Kings", chapters: 25 },
    { key: "1-chronicles", name: "1 Chronicles", chapters: 29 },
    { key: "2-chronicles", name: "2 Chronicles", chapters: 36 },
    { key: "ezra", name: "Ezra", chapters: 10 },
    { key: "nehemiah", name: "Nehemiah", chapters: 13 },
    { key: "tobit", name: "Tobit", chapters: 14 },
    { key: "judith", name: "Judith", chapters: 16 },
    { key: "esther", name: "Esther", chapters: 10 },
    { key: "1-maccabees", name: "1 Maccabees", chapters: 16 },
    { key: "2-maccabees", name: "2 Maccabees", chapters: 15 },
    { key: "job", name: "Job", chapters: 42 },
    { key: "psalm", name: "Psalms", chapters: 150 },
    { key: "proverbs", name: "Proverbs", chapters: 31 },
    { key: "ecclesiastes", name: "Ecclesiastes", chapters: 12 },
    { key: "song-of-solomon", name: "Song of Solomon", chapters: 8 },
    { key: "wisdom-of-solomon", name: "Wisdom of Solomon", chapters: 19 },
    { key: "wisdom-of-sirach", name: "Wisdom of Sirach", chapters: 51 },
    { key: "isaiah", name: "Isaiah", chapters: 66 },
    { key: "jeremiah", name: "Jeremiah", chapters: 52 },
    { key: "lamentations", name: "Lamentations", chapters: 5 },
    { key: "baruch", name: "Baruch", chapters: 6 },
    { key: "ezekiel", name: "Ezekiel", chapters: 48 },
    { key: "daniel", name: "Daniel", chapters: 12 },
    { key: "hosea", name: "Hosea", chapters: 14 },
    { key: "joel", name: "Joel", chapters: 3 },
    { key: "amos", name: "Amos", chapters: 9 },
    { key: "obadiah", name: "Obadiah", chapters: 1 },
    { key: "jonah", name: "Jonah", chapters: 4 },
    { key: "micah", name: "Micah", chapters: 7 },
    { key: "nahum", name: "Nahum", chapters: 3 },
    { key: "habakkuk", name: "Habakkuk", chapters: 3 },
    { key: "zephaniah", name: "Zephaniah", chapters: 3 },
    { key: "haggai", name: "Haggai", chapters: 2 },
    { key: "zechariah", name: "Zechariah", chapters: 14 },
    { key: "malachi", name: "Malachi", chapters: 4 },
  ],
  new: [
    { key: "matthew", name: "Matthew", chapters: 28 },
    { key: "mark", name: "Mark", chapters: 16 },
    { key: "luke", name: "Luke", chapters: 24 },
    { key: "john", name: "John", chapters: 21 },
    { key: "acts", name: "Acts", chapters: 28 },
    { key: "romans", name: "Romans", chapters: 16 },
    { key: "1-corinthians", name: "1 Corinthians", chapters: 16 },
    { key: "2-corinthians", name: "2 Corinthians", chapters: 13 },
    { key: "galatians", name: "Galatians", chapters: 6 },
    { key: "ephesians", name: "Ephesians", chapters: 6 },
    { key: "philippians", name: "Philippians", chapters: 4 },
    { key: "colossians", name: "Colossians", chapters: 4 },
    { key: "1-thessalonians", name: "1 Thessalonians", chapters: 5 },
    { key: "2-thessalonians", name: "2 Thessalonians", chapters: 3 },
    { key: "1-timothy", name: "1 Timothy", chapters: 6 },
    { key: "2-timothy", name: "2 Timothy", chapters: 4 },
    { key: "titus", name: "Titus", chapters: 3 },
    { key: "philemon", name: "Philemon", chapters: 1 },
    { key: "hebrews", name: "Hebrews", chapters: 13 },
    { key: "james", name: "James", chapters: 5 },
    { key: "1-peter", name: "1 Peter", chapters: 5 },
    { key: "2-peter", name: "2 Peter", chapters: 3 },
    { key: "1-john", name: "1 John", chapters: 5 },
    { key: "2-john", name: "2 John", chapters: 1 },
    { key: "3-john", name: "3 John", chapters: 1 },
    { key: "jude", name: "Jude", chapters: 1 },
    { key: "revelation", name: "Revelation", chapters: 22 },
  ],
};

/**
 * Parse MDX file into verses
 */
function parseMDX(content) {
  const lines = content.split("\n");
  const verses = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Match verse pattern: "1. Text here"
    const match = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (match) {
      const [, numberStr, text] = match;
      verses.push({
        number: parseInt(numberStr, 10),
        text: text.trim(),
      });
    }
  }

  return verses;
}

/**
 * Convert MDX file to V2 JSON format
 */
function convertToV2(mdxPath, testament, bookKey, bookName, chapterNum) {
  const content = fs.readFileSync(mdxPath, "utf-8");
  const verses = parseMDX(content);

  // Check if audio exists
  const audioTimingsPath = path.join(PROJECT_ROOT, "public", "audio-timings", `${bookKey}.json`);
  const hasAudio = fs.existsSync(audioTimingsPath);

  const chapterData = {
    testament,
    book: bookKey,
    bookName,
    chapter: chapterNum,
    verses: verses.map((v) => ({
      number: v.number,
      text: v.text,
    })),
    metadata: {
      verseCount: verses.length,
      hasAudio,
      lastModified: new Date().toISOString(),
    },
  };

  return chapterData;
}

/**
 * Main migration function
 */
function migrate() {
  console.log("🔄 Starting MDX → JSON migration...\n");

  // Create output directory
  if (fs.existsSync(OUTPUT_DIR)) {
    fs.rmSync(OUTPUT_DIR, { recursive: true });
  }
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  let totalFiles = 0;
  let totalVerses = 0;

  // Process each testament
  for (const testament of ["old", "new"]) {
    const testamentDir = path.join(DATA_DIR, `${testament}-testament`);
    if (!fs.existsSync(testamentDir)) continue;

    const outputTestamentDir = path.join(OUTPUT_DIR, `${testament}-testament`);
    fs.mkdirSync(outputTestamentDir, { recursive: true });

    // Get all books in this testament
    const books = BIBLE_BOOKS[testament];

    for (const book of books) {
      const bookDir = path.join(testamentDir, book.key);
      if (!fs.existsSync(bookDir)) {
        console.log(`⚠️  Skipping ${book.name} (directory not found)`);
        continue;
      }

      const outputBookDir = path.join(outputTestamentDir, book.key);
      fs.mkdirSync(outputBookDir, { recursive: true });

      // Process each chapter
      for (let chapterNum = 1; chapterNum <= book.chapters; chapterNum++) {
        const mdxPath = path.join(bookDir, `${chapterNum}.mdx`);
        if (!fs.existsSync(mdxPath)) {
          // Skip silently - many chapters don't exist yet
          continue;
        }

        try {
          const jsonData = convertToV2(mdxPath, testament, book.key, book.name, chapterNum);
          const outputPath = path.join(outputBookDir, `${chapterNum}.json`);

          fs.writeFileSync(outputPath, JSON.stringify(jsonData, null, 2), "utf-8");

          totalFiles++;
          totalVerses += jsonData.metadata.verseCount;

          console.log(`✓ ${book.name} ${chapterNum} (${jsonData.metadata.verseCount} verses)`);
        } catch (err) {
          console.error(`✗ Error processing ${book.name} ${chapterNum}:`, err.message);
        }
      }
    }
  }

  console.log(`\n✅ Migration complete!`);
  console.log(`   Files converted: ${totalFiles}`);
  console.log(`   Total verses: ${totalVerses}`);
  console.log(`   Output: ${OUTPUT_DIR}`);
}

// Run migration
migrate();
