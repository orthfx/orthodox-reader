import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read transcript
const transcriptPath = path.join(__dirname, "titus-transcript.txt");
const transcript = fs.readFileSync(transcriptPath, "utf-8");

// Read verse files
const titusChapters = [1, 2, 3].map((ch) => {
  const mdxPath = path.join(__dirname, "..", "src", "data", "new-testament", "titus", `${ch}.mdx`);
  const content = fs.readFileSync(mdxPath, "utf-8");

  const verses = [];
  const lines = content.split("\n").filter((line) => line.trim());

  lines.forEach((line) => {
    const match = line.match(/^(\d+)\.\s*(.+)$/);
    if (match) {
      verses.push({
        number: parseInt(match[1]),
        text: match[2],
      });
    }
  });

  return { chapter: ch, verses };
});

// Parse transcript into timestamped chunks
const transcriptLines = transcript.split("\n");
const chunks = [];
let currentTime = 0;
let currentText = "";

transcriptLines.forEach((line) => {
  const timeMatch = line.match(/^(\d{2}):(\d{2})\s+(.+)$/);
  if (timeMatch) {
    if (currentText) {
      chunks.push({ time: currentTime, text: currentText.trim() });
    }
    const minutes = parseInt(timeMatch[1]);
    const seconds = parseInt(timeMatch[2]);
    currentTime = minutes * 60 + seconds;
    currentText = timeMatch[3];
  } else {
    currentText += " " + line;
  }
});

if (currentText) {
  chunks.push({ time: currentTime, text: currentText.trim() });
}

// Normalize text for matching (remove punctuation, lowercase)
function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[,;:.!?—–-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Build timing data by matching chunks to verses
const timingData = { chapters: {} };
let currentChapter = 1;
let currentVerse = 1;
let chunkIndex = 0;
let fullTranscript = chunks.map((c) => normalize(c.text)).join(" ");

titusChapters.forEach(({ chapter, verses }) => {
  timingData.chapters[chapter] = { verses: [] };

  verses.forEach((verse) => {
    const verseText = normalize(verse.text);

    // Find this verse text in the transcript
    const startPos = fullTranscript.indexOf(verseText.substring(0, 30)); // Match first 30 chars

    if (startPos >= 0) {
      // Find which chunk contains this position
      let charCount = 0;
      for (let i = chunkIndex; i < chunks.length; i++) {
        const chunkLen = normalize(chunks[i].text).length + 1; // +1 for space

        if (charCount + chunkLen > startPos) {
          timingData.chapters[chapter].verses.push({
            number: verse.number,
            start: chunks[i].time,
          });
          chunkIndex = i;
          break;
        }

        charCount += chunkLen;
      }
    } else {
      console.warn(`Could not find verse ${chapter}:${verse.number}`);
    }
  });
});

// Output JSON
const outputPath = path.join(__dirname, "..", "public", "audio-timings", "titus.json");
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(timingData, null, 2));

console.log("Timing data generated:", outputPath);
console.log(JSON.stringify(timingData, null, 2));
