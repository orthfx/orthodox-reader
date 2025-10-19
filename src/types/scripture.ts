/**
 * V2 Scripture Data Format
 *
 * This format uses clean text with offset-based annotations
 * to support cross-references, footnotes, and other metadata
 * while keeping the text pristine and searchable.
 */

export interface ChapterData {
  testament: 'old' | 'new'
  book: string              // 'john', '1-john', etc.
  bookName: string          // 'John', '1 John'
  chapter: number

  verses: Verse[]
  headings?: Heading[]
  metadata: ChapterMetadata
}

export interface Verse {
  number: number
  text: string              // Plain text, no markup

  // Annotations overlay
  annotations?: Annotation[]

  // Verse-level metadata
  poetry?: boolean          // For Psalms, etc.
  redLetter?: boolean       // Jesus' words
  speaker?: string          // 'jesus', 'narrator', 'paul', etc.
}

export interface Annotation {
  type: 'crossref' | 'footnote' | 'study-note' | 'strong-number' | 'highlight' | 'personal-note'

  // Character offsets (0-indexed, inclusive start, exclusive end)
  start: number
  end: number
  phrase: string            // The actual text (for validation)

  // Type-specific data
  data: CrossRefData | FootnoteData | StudyNoteData | StrongNumberData | HighlightData | PersonalNoteData
}

export interface CrossRefData {
  refs: BibleRef[]          // References to other verses
  category?: 'quotation' | 'allusion' | 'parallel' | 'theme'
}

export interface BibleRef {
  testament: 'old' | 'new'
  book: string
  chapter: number
  verse: number
  endVerse?: number         // For ranges like "John 3:16-17"
}

export interface FootnoteData {
  id: string                // Unique ID
  marker: string            // 'a', 'b', etc.
  text: string
  category?: 'translation' | 'textual' | 'historical'
}

export interface StudyNoteData {
  id: string
  title: string
  text: string
  category?: string
}

export interface StrongNumberData {
  strongs: string           // 'H1234' or 'G5678'
  transliteration?: string
  definition?: string
}

export interface HighlightData {
  color: string
  note?: string
}

export interface PersonalNoteData {
  id: string
  text: string
  createdAt: string
}

export interface Heading {
  beforeVerse: number
  text: string
  level?: 1 | 2             // h2 or h3
}

export interface ChapterMetadata {
  hasAudio?: boolean
  audioFile?: string
  audioTimings?: string     // Path to timing JSON

  // For validation
  verseCount: number
  lastModified?: string
}
