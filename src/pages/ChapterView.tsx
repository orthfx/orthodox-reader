import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { bibleBooks, getBook } from "@/data/bibleBooks";
import { BookNavigation } from "@/components/book-navigation";
import { AudioPlayer } from "@/components/audio-player";
import { AudioToggle } from "@/components/audio-toggle";
import { SettingsToggle } from "@/components/settings-toggle";
import { FontToggle } from "@/components/font-toggle";
import { ModeToggle } from "@/components/mode-toggle";

interface Verse {
  number: number;
  text: string;
}

interface ChapterData {
  testament: string;
  book: string;
  chapter: number;
  verses: Verse[];
  bookName: string;
}

export default function ChapterView() {
  const { testament, book, chapter } = useParams<{
    testament: string;
    book: string;
    chapter: string;
  }>();
  const navigate = useNavigate();
  const [chapters, setChapters] = useState<ChapterData[]>([]);
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentVisibleChapter, setCurrentVisibleChapter] = useState<ChapterData | null>(null);
  const [audioTimings, setAudioTimings] = useState<any>(null);
  const [currentAudioVerse, setCurrentAudioVerse] = useState<number | null>(null);
  const [hasAudio, setHasAudio] = useState(false);
  const [audioPlayerVisible, setAudioPlayerVisible] = useState(false);
  const [audioSourceBook, setAudioSourceBook] = useState<string | null>(null); // Track which book the audio is from
  const [audioSourceTestament, setAudioSourceTestament] = useState<string | null>(null); // Track testament of audio source
  const [audioSourceChapter, setAudioSourceChapter] = useState<number | null>(null); // Track chapter of audio source
  const [audioIsPlaying, setAudioIsPlaying] = useState(false); // Track if audio is currently playing
  const [audioHasBeenInteracted, setAudioHasBeenInteracted] = useState(false); // Track if user has played/paused
  const [currentVerseVisible, setCurrentVerseVisible] = useState(true); // Is the current audio verse visible on screen?
  const [userWantsTracking, setUserWantsTracking] = useState(true); // Does user want auto-scroll tracking?
  const scrollToVerseAfterLoad = useRef<number | null>(null); // Verse to scroll to after chapter loads
  const isAutoScrolling = useRef(false); // Flag to indicate we're doing an auto-scroll
  const userScrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null); // Timeout for debouncing user scroll detection
  const [savedAudioPosition, setSavedAudioPosition] = useState<{
    time: number;
    shouldAutoPlay: boolean;
  } | null>(null);
  const observerTargetBottom = useRef<HTMLDivElement>(null);
  const observerTargetTop = useRef<HTMLDivElement>(null);
  const loadingMore = useRef(false);
  const chapterRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const isNavigating = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pendingScrollAdjustment = useRef<{
    type: "absolute" | "add-top";
    value: number;
    chapterKey?: string;
  } | null>(null);

  const testamentType = testament === "old" ? "old" : "new";
  const bookData = getBook(testamentType, book || "");
  const currentChapter = parseInt(chapter || "1");

  const canGoPrevious = currentChapter > 1;
  const canGoNext = bookData && currentChapter < bookData.totalChapters;

  const handlePrevious = () => {
    if (canGoPrevious) {
      navigate(`/${testament}/${book}/${currentChapter - 1}`);
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      navigate(`/${testament}/${book}/${currentChapter + 1}`);
    }
  };

  const handleHome = () => {
    navigate("/");
  };

  // Get previous chapter/book in sequence
  const getPreviousChapter = (testament: string, bookSlug: string, chapterNum: number) => {
    const testamentType = testament === "old" ? "old" : "new";
    const currentBook = getBook(testamentType, bookSlug);

    if (!currentBook) return null;

    // If there's a previous chapter in this book
    if (chapterNum > 1) {
      return { testament, book: bookSlug, chapter: chapterNum - 1 };
    }

    // Otherwise, move to previous book
    const books = testamentType === "old" ? bibleBooks.oldTestament : bibleBooks.newTestament;
    const currentIndex = books.findIndex((b) => b.slug === bookSlug);

    if (currentIndex > 0) {
      // Previous book in same testament
      const prevBook = books[currentIndex - 1];
      return { testament, book: prevBook.slug, chapter: prevBook.totalChapters };
    } else if (testamentType === "new") {
      // Move to Old Testament (last book, last chapter)
      const lastOTBook = bibleBooks.oldTestament[bibleBooks.oldTestament.length - 1];
      return { testament: "old", book: lastOTBook.slug, chapter: lastOTBook.totalChapters };
    }

    return null; // Beginning of Bible
  };

  // Get next chapter/book in sequence
  const getNextChapter = (testament: string, bookSlug: string, chapterNum: number) => {
    const testamentType = testament === "old" ? "old" : "new";
    const currentBook = getBook(testamentType, bookSlug);

    if (!currentBook) return null;

    // If there's another chapter in this book
    if (chapterNum < currentBook.totalChapters) {
      return { testament, book: bookSlug, chapter: chapterNum + 1 };
    }

    // Otherwise, move to next book
    const books = testamentType === "old" ? bibleBooks.oldTestament : bibleBooks.newTestament;
    const currentIndex = books.findIndex((b) => b.slug === bookSlug);

    if (currentIndex < books.length - 1) {
      // Next book in same testament
      const nextBook = books[currentIndex + 1];
      return { testament, book: nextBook.slug, chapter: 1 };
    } else if (testamentType === "old") {
      // Move to New Testament
      return { testament: "new", book: bibleBooks.newTestament[0].slug, chapter: 1 };
    }

    return null; // End of Bible
  };

  // Load a specific chapter
  const loadChapterData = async (
    testament: string,
    bookSlug: string,
    chapterNum: number,
  ): Promise<ChapterData | null> => {
    const testamentType = testament === "old" ? "old" : "new";
    const bookData = getBook(testamentType, bookSlug);

    if (!bookData) {
      return null;
    }

    // Handle "Coming Soon" books - create a placeholder chapter
    if (bookData.chaptersAvailable.length === 0) {
      return {
        testament,
        book: bookSlug,
        chapter: 1,
        verses: [
          {
            number: 0,
            text: `This book is coming soon. We're working on adding ${bookData.name} with its ${bookData.totalChapters} chapters.`,
          },
        ],
        bookName: bookData.name,
      };
    }

    if (!bookData.chaptersAvailable.includes(chapterNum)) {
      return null;
    }

    try {
      let testamentPath = testament === "old" ? "old-testament" : "new-testament";
      if (bookSlug === "hebrews" && testament === "new") {
        testamentPath = "old-testament";
      }

      // Dynamic import of MDX file
      const chapterModule = await import(
        `@/data/${testamentPath}/${bookSlug}/${chapterNum}.mdx?raw`
      );
      const text = chapterModule.default;

      const lines = text.split("\n").filter((line: string) => line.trim());
      const parsedVerses: Verse[] = [];

      lines.forEach((line: string) => {
        const match = line.match(/^(\d+)\.\s*(.+)$/);
        if (match) {
          parsedVerses.push({
            number: parseInt(match[1]),
            text: match[2],
          });
        }
      });

      return {
        testament,
        book: bookSlug,
        chapter: chapterNum,
        verses: parsedVerses,
        bookName: bookData.name,
      };
    } catch {
      return null;
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && canGoPrevious) {
        handlePrevious();
      } else if (e.key === "ArrowRight" && canGoNext) {
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [currentChapter, bookData]);

  // Initial load and URL change
  useEffect(() => {
    async function initialize() {
      if (!book || !chapter) return;

      isNavigating.current = true;
      setLoading(true);
      setError(null);

      // Load current chapter
      const currentData = await loadChapterData(testament!, book, currentChapter);

      if (!currentData) {
        setError("Chapter not found");
        setLoading(false);
        isNavigating.current = false;
        return;
      }

      // Only load ±1 chapter to keep things light
      let prevInfo = getPreviousChapter(testament!, book, currentChapter);
      const prevData = prevInfo
        ? await loadChapterData(prevInfo.testament, prevInfo.book, prevInfo.chapter)
        : null;

      let nextInfo = getNextChapter(testament!, book, currentChapter);
      const nextData = nextInfo
        ? await loadChapterData(nextInfo.testament, nextInfo.book, nextInfo.chapter)
        : null;

      const newChapters = [
        ...(prevData ? [prevData] : []),
        currentData,
        ...(nextData ? [nextData] : []),
      ];

      setChapters(newChapters);
      setCurrentVisibleChapter(currentData);
      setLoading(false);
      setInitialLoad(false);

      // Wait for DOM to render, then scroll
      requestAnimationFrame(() => {
        setTimeout(() => {
          // Check if we need to scroll to a specific verse (from Resume button)
          if (scrollToVerseAfterLoad.current !== null) {
            const verseNum = scrollToVerseAfterLoad.current;
            scrollToVerseAfterLoad.current = null; // Clear the flag

            const chapterKey = `${testament}::${book}::${currentChapter}`;
            const verseElement = document.querySelector(
              `[data-chapter-key="${chapterKey}"][data-verse="${verseNum}"]`,
            );

            if (verseElement) {
              const headerOffset = 100;
              const elementPosition = verseElement.getBoundingClientRect().top;
              const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

              window.scrollTo({
                top: offsetPosition,
                behavior: "instant",
              });
            }
          } else {
            // Normal navigation - scroll to top of chapter
            const chapterKey = `${testament}::${book}::${currentChapter}`;
            const element = chapterRefs.current.get(chapterKey);
            if (element) {
              const rect = element.getBoundingClientRect();
              const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
              const targetTop = rect.top + scrollTop - 80; // Account for fixed header

              window.scrollTo({
                top: targetTop,
                behavior: "instant",
              });
            }
          }
          isNavigating.current = false;
        }, 0);
      });
    }

    initialize();
  }, [testament, book, chapter]);

  // Infinite scroll observers (top and bottom) with cleanup
  useEffect(() => {
    // Bottom observer - load next chapters
    const bottomObserver = new IntersectionObserver(
      async (entries) => {
        if (entries[0].isIntersecting && !loadingMore.current && chapters.length > 0) {
          loadingMore.current = true;

          const lastChapter = chapters[chapters.length - 1];
          const nextInfo = getNextChapter(
            lastChapter.testament,
            lastChapter.book,
            lastChapter.chapter,
          );

          if (nextInfo) {
            const nextData = await loadChapterData(
              nextInfo.testament,
              nextInfo.book,
              nextInfo.chapter,
            );
            if (nextData) {
              setChapters((prev) => {
                const updated = [...prev, nextData];
                // Keep max 7 chapters, remove from top to preserve scroll
                if (updated.length > 7) {
                  // Calculate scroll adjustment before removing element
                  const scrollBefore = window.pageYOffset;
                  const firstChapterKey = `${updated[0].testament}::${updated[0].book}::${updated[0].chapter}`;
                  const firstEl = chapterRefs.current.get(firstChapterKey);
                  const firstElHeight = firstEl?.offsetHeight || 0;

                  // Store the adjustment to be applied after React updates DOM
                  pendingScrollAdjustment.current = {
                    type: "absolute",
                    value: scrollBefore - firstElHeight,
                  };

                  return updated.slice(-7);
                }
                return updated;
              });
            }
          }

          loadingMore.current = false;
        }
      },
      { rootMargin: "600px" },
    );

    // Top observer - load previous chapters
    const topObserver = new IntersectionObserver(
      async (entries) => {
        if (entries[0].isIntersecting && !loadingMore.current && chapters.length > 0) {
          loadingMore.current = true;

          const firstChapter = chapters[0];
          const prevInfo = getPreviousChapter(
            firstChapter.testament,
            firstChapter.book,
            firstChapter.chapter,
          );

          if (prevInfo) {
            const prevData = await loadChapterData(
              prevInfo.testament,
              prevInfo.book,
              prevInfo.chapter,
            );
            if (prevData) {
              // Store scroll position before adding
              const scrollBefore = window.pageYOffset;

              setChapters((prev) => {
                const updated = [prevData, ...prev];

                // We'll need to adjust scroll by the height of the new element
                // Store current scroll, and we'll add the new element's height after React renders it
                const newChapterKey = `${prevData.testament}::${prevData.book}::${prevData.chapter}`;
                pendingScrollAdjustment.current = {
                  type: "add-top",
                  value: scrollBefore,
                  chapterKey: newChapterKey,
                };

                // Keep max 7 chapters, remove from bottom
                return updated.length > 7 ? updated.slice(0, 7) : updated;
              });
            }
          }

          loadingMore.current = false;
        }
      },
      { rootMargin: "600px" },
    );

    if (observerTargetBottom.current) {
      bottomObserver.observe(observerTargetBottom.current);
    }

    if (observerTargetTop.current) {
      topObserver.observe(observerTargetTop.current);
    }

    return () => {
      bottomObserver.disconnect();
      topObserver.disconnect();
    };
  }, [chapters]);

  // Track visible chapter for header/title and update URL
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (isNavigating.current) return;

        // Find the most visible chapter
        let mostVisibleEntry: IntersectionObserverEntry | null = null;
        let maxVisibility = 0;

        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > maxVisibility) {
            maxVisibility = entry.intersectionRatio;
            mostVisibleEntry = entry;
          }
        }

        if (mostVisibleEntry && maxVisibility > 0.3) {
          const key = mostVisibleEntry.target.getAttribute("data-chapter-key");
          if (key) {
            const [testamentKey, bookKey, chapterStr] = key.split("::");
            const chapterNum = parseInt(chapterStr);
            const chapterData = chapters.find(
              (c) => c.testament === testamentKey && c.book === bookKey && c.chapter === chapterNum,
            );
            if (chapterData) {
              setCurrentVisibleChapter(chapterData);

              // Update URL without triggering re-load
              const newUrl = `/${testamentKey}/${bookKey}/${chapterNum}`;
              if (window.location.pathname !== newUrl) {
                window.history.replaceState(null, "", newUrl);
              }
            }
          }
        }
      },
      {
        threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0],
        rootMargin: "-80px 0px -80px 0px",
      },
    );

    chapterRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [chapters]);

  // Apply scroll adjustment after DOM updates
  useEffect(() => {
    if (pendingScrollAdjustment.current !== null) {
      const adjustment = pendingScrollAdjustment.current;

      // Use setTimeout to ensure React has committed DOM changes
      setTimeout(() => {
        requestAnimationFrame(() => {
          if (adjustment.type === "absolute") {
            // Direct scroll position (used when removing top chapter while scrolling down)
            window.scrollTo(0, adjustment.value);
          } else if (adjustment.type === "add-top" && adjustment.chapterKey) {
            // Adding chapter on top - need to add its height to current scroll
            const newFirstEl = chapterRefs.current.get(adjustment.chapterKey);
            if (newFirstEl) {
              window.scrollTo(0, adjustment.value + newFirstEl.offsetHeight);
            }
          }
          pendingScrollAdjustment.current = null;
        });
      }, 0);
    }
  }, [chapters]);

  // Update browser title and save reading position
  useEffect(() => {
    if (currentVisibleChapter) {
      document.title = `${currentVisibleChapter.bookName} ${currentVisibleChapter.chapter} - Orthodox Bible`;

      // Save reading position to localStorage
      localStorage.setItem(
        "ortho-bible-last-position",
        JSON.stringify({
          testament: currentVisibleChapter.testament,
          book: currentVisibleChapter.book,
          chapter: currentVisibleChapter.chapter,
          bookName: currentVisibleChapter.bookName,
        }),
      );
    }
  }, [currentVisibleChapter]);

  // Load saved audio position on mount
  useEffect(() => {
    const saved = localStorage.getItem("ortho-bible-audio-position");
    if (saved) {
      try {
        const position = JSON.parse(saved);
        // Check if this matches the current page we're viewing
        if (
          position.book === book &&
          position.testament === testament &&
          position.chapter === currentChapter
        ) {
          setSavedAudioPosition({
            time: position.time,
            shouldAutoPlay: position.isPlaying, // Resume playing if it was playing
          });
          setAudioPlayerVisible(true); // Show player if we have saved position
          setAudioHasBeenInteracted(true);
        } else if (position.book && position.testament && position.chapter) {
          // Saved position is for a different chapter - still show player toggle but don't restore position
          setAudioHasBeenInteracted(true);
        }
      } catch (err) {
        console.error("Failed to restore audio position:", err);
      }
    }
  }, []); // Only run once on mount

  // Load audio timings if available - track by visible chapter's book
  useEffect(() => {
    async function loadAudioTimings() {
      const currentBook = currentVisibleChapter?.book;
      if (!currentBook) return;

      try {
        const response = await fetch(`/audio-timings/${currentBook}.json`);
        if (response.ok) {
          const data = await response.json();
          setAudioTimings(data);
          setHasAudio(true);
          // Remember the source book/testament/chapter when audio is found
          setAudioSourceBook(currentBook);
          setAudioSourceTestament(currentVisibleChapter.testament);
          setAudioSourceChapter(currentVisibleChapter.chapter);
        } else {
          // Don't clear audioTimings or audioSourceBook when scrolling to books without audio
          // This allows audio to keep playing
          setHasAudio(false);
        }
      } catch {
        setHasAudio(false);
      }
    }

    loadAudioTimings();
  }, [
    currentVisibleChapter?.book,
    currentVisibleChapter?.testament,
    currentVisibleChapter?.chapter,
  ]);

  // Check if ANY book has audio available (for showing audio toggle)
  const [audioAvailable, setAudioAvailable] = useState(false);
  useEffect(() => {
    // Check if titus audio exists (or check for any audio files)
    fetch("/audio-timings/titus.json")
      .then((res) => setAudioAvailable(res.ok))
      .catch(() => setAudioAvailable(false));
  }, []);

  // Handle audio time updates
  const handleAudioTimeUpdate = (currentTime: number) => {
    if (!audioTimings || !audioSourceChapter) return;

    // Use audioSourceChapter instead of currentVisibleChapter so tracking works even when viewing other books
    const chapterTimings = audioTimings.chapters[audioSourceChapter];
    if (!chapterTimings) return;

    // Find current verse based on time
    let currentVerse = null;
    for (let i = chapterTimings.verses.length - 1; i >= 0; i--) {
      if (currentTime >= chapterTimings.verses[i].start) {
        currentVerse = chapterTimings.verses[i].number;
        break;
      }
    }

    setCurrentAudioVerse(currentVerse);

    // Save audio position to localStorage
    if (audioSourceBook && audioSourceTestament && audioSourceChapter) {
      localStorage.setItem(
        "ortho-bible-audio-position",
        JSON.stringify({
          testament: audioSourceTestament,
          book: audioSourceBook,
          chapter: audioSourceChapter,
          verse: currentVerse,
          time: currentTime,
          isPlaying: audioIsPlaying,
        }),
      );
    }
  };

  // Detect user scrolling (not auto-scroll) to disable tracking
  useEffect(() => {
    const handleUserScroll = () => {
      // Ignore if auto-scrolling is in progress
      if (isAutoScrolling.current) return;

      // Debounce: only disable tracking if user continues scrolling
      if (userScrollTimeout.current) {
        clearTimeout(userScrollTimeout.current);
      }

      userScrollTimeout.current = setTimeout(() => {
        // User has scrolled manually - disable tracking
        setUserWantsTracking(false);
      }, 100); // 100ms debounce
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Only disable on arrow keys and page up/down
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key)) {
        handleUserScroll();
      }
    };

    // Listen for actual user scroll events
    window.addEventListener("wheel", handleUserScroll, { passive: true });
    window.addEventListener("touchmove", handleUserScroll, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleUserScroll);
      window.removeEventListener("touchmove", handleUserScroll);
      window.removeEventListener("keydown", handleKeyDown);
      if (userScrollTimeout.current) {
        clearTimeout(userScrollTimeout.current);
      }
    };
  }, []);

  // Track visibility of current audio verse (for showing Resume button)
  useEffect(() => {
    if (!audioTimings || !currentAudioVerse || !audioSourceBook || !audioSourceChapter) {
      setCurrentVerseVisible(true);
      return;
    }

    // Find the current verse element
    const chapterKey = `${audioSourceTestament}::${audioSourceBook}::${audioSourceChapter}`;
    const verseElement = document.querySelector(
      `[data-chapter-key="${chapterKey}"][data-verse="${currentAudioVerse}"]`,
    );

    if (!verseElement) {
      // Verse element doesn't exist in DOM (scrolled too far away)
      setCurrentVerseVisible(false);
      return;
    }

    // Use Intersection Observer to track visibility (for Resume button only)
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setCurrentVerseVisible(entry.isIntersecting);
        });
      },
      {
        threshold: 0.1, // Consider visible if at least 10% is in viewport
        rootMargin: "-100px 0px -100px 0px", // Account for header/footer
      },
    );

    observer.observe(verseElement);
    return () => observer.disconnect();
  }, [currentAudioVerse, audioSourceBook, audioSourceChapter, audioSourceTestament, audioTimings]);

  // Auto-scroll to current verse when it changes (only if user wants tracking and viewing correct book)
  useEffect(() => {
    // Only auto-scroll if user hasn't disabled tracking
    if (!userWantsTracking) return;
    if (!currentAudioVerse || !audioPlayerVisible || !hasAudio) return;

    // Only auto-scroll if we're viewing the book with audio
    if (currentVisibleChapter?.book !== audioSourceBook) return;

    const chapterKey = `${audioSourceTestament}::${audioSourceBook}::${audioSourceChapter}`;
    const verseElement = document.querySelector(
      `[data-chapter-key="${chapterKey}"][data-verse="${currentAudioVerse}"]`,
    );

    if (verseElement) {
      const headerOffset = 100;
      const elementPosition = verseElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      // Set flag to indicate we're auto-scrolling
      isAutoScrolling.current = true;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });

      // Clear the auto-scroll flag after animation completes (smooth scroll takes ~500ms)
      setTimeout(() => {
        isAutoScrolling.current = false;
      }, 600);
    }
  }, [
    currentAudioVerse,
    userWantsTracking,
    audioPlayerVisible,
    hasAudio,
    currentVisibleChapter,
    audioSourceBook,
    audioSourceChapter,
    audioSourceTestament,
  ]);

  // Resume tracking handler - navigate back to the book with audio
  const handleResumeTracking = () => {
    // Re-enable tracking
    setUserWantsTracking(true);

    // Navigate to the chapter that has the audio instead of scrolling
    // This ensures the chapter is loaded fresh if it was unloaded during infinite scroll
    if (audioSourceBook && audioSourceTestament && audioSourceChapter && currentAudioVerse) {
      // Remember to scroll to the current verse after the chapter loads
      scrollToVerseAfterLoad.current = currentAudioVerse;
      // Navigate to the chapter with audio
      navigate(`/${audioSourceTestament}/${audioSourceBook}/${audioSourceChapter}`);
    }
  };

  if (initialLoad && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (error || !bookData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="text-destructive">Chapter not found</div>
        <button
          onClick={handleHome}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md"
        >
          Go Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="fixed top-0 left-0 right-0 z-10 bg-background/95 backdrop-blur border-b">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="w-20" /> {/* Spacer */}
          <BookNavigation
            currentBookName={currentVisibleChapter?.bookName || bookData?.name || ""}
            currentTestament={testament || "new"}
            currentBook={book || ""}
            currentChapter={currentVisibleChapter?.chapter || currentChapter}
          />
          <div className="flex gap-2">
            {audioAvailable && (
              <AudioToggle
                isVisible={audioPlayerVisible}
                onToggle={() => setAudioPlayerVisible(!audioPlayerVisible)}
              />
            )}
            <FontToggle />
            <ModeToggle />
            <SettingsToggle />
          </div>
        </div>
      </div>

      {/* Resume Tracking Button */}
      {!userWantsTracking &&
        !currentVerseVisible &&
        audioPlayerVisible &&
        currentAudioVerse &&
        audioTimings && (
          <div className="fixed bottom-32 left-0 right-0 z-30 px-4 flex justify-center">
            <button
              onClick={handleResumeTracking}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 transition-colors text-sm font-medium"
            >
              Resume text tracking
            </button>
          </div>
        )}

      {/* Fixed Audio Player */}
      {audioPlayerVisible && (
        <div className="fixed bottom-4 left-0 right-0 z-20 px-4">
          <div className="max-w-3xl mx-auto">
            {audioTimings && (hasAudio || audioIsPlaying || audioHasBeenInteracted) ? (
              // Show player with controls when: current book has audio, or audio is playing/paused from another book
              <AudioPlayer
                audioFile={`/${audioTimings.audioFile}`}
                onTimeUpdate={handleAudioTimeUpdate}
                onPlayingStateChange={(playing) => {
                  setAudioIsPlaying(playing);
                  if (!audioHasBeenInteracted) {
                    setAudioHasBeenInteracted(true);
                  }
                }}
                currentVerse={hasAudio ? currentAudioVerse || undefined : undefined}
                unavailableMessage={
                  !hasAudio
                    ? `Audio not available for ${currentVisibleChapter?.bookName || "this book"}`
                    : undefined
                }
                initialTime={savedAudioPosition?.time}
                shouldAutoPlay={savedAudioPosition?.shouldAutoPlay}
              />
            ) : (
              // Show simple message when audio player hasn't been used yet and no audio for current book
              <div className="bg-card border rounded-lg p-4 shadow-lg">
                <div className="text-center text-muted-foreground text-sm">
                  Audio not available for {currentVisibleChapter?.bookName || "this book"}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Chapters Content */}
      <div className="max-w-3xl mx-auto px-6 py-8 pt-24" ref={containerRef}>
        {/* Top scroll trigger */}
        <div ref={observerTargetTop} className="h-4" />

        {chapters.map((chapterData, index) => {
          const chapterKey = `${chapterData.testament}::${chapterData.book}::${chapterData.chapter}`;
          const isFirstChapter = chapterData.chapter === 1;

          // Check if this is the first New Testament chapter after Old Testament
          const prevChapter = index > 0 ? chapters[index - 1] : null;
          const isTestamentTransition =
            prevChapter && prevChapter.testament === "old" && chapterData.testament === "new";

          return (
            <div key={chapterKey}>
              {/* Testament Separator */}
              {isTestamentTransition && (
                <div className="my-16 flex items-center justify-center">
                  <div className="flex-1 h-px bg-border"></div>
                  <span className="px-6 text-sm text-muted-foreground uppercase tracking-wider">
                    New Testament
                  </span>
                  <div className="flex-1 h-px bg-border"></div>
                </div>
              )}

              <div
                ref={(el) => {
                  if (el) chapterRefs.current.set(chapterKey, el);
                }}
                data-chapter-key={chapterKey}
                className="mb-16"
              >
                {/* Book Heading - Only for first chapter */}
                {isFirstChapter && (
                  <div className="mb-12 text-center">
                    <h1 className="text-4xl font-bold mb-6">{chapterData.bookName}</h1>
                    <div className="flex justify-center mb-8">
                      <img
                        src="/cover.svg"
                        alt={chapterData.bookName}
                        className="w-32 h-32 opacity-80"
                      />
                    </div>
                  </div>
                )}

                {/* Chapter Number - Drop Cap Style */}
                <div className="mb-6">
                  <span className="float-left text-7xl font-bold leading-none mr-3 mt-1">
                    {chapterData.chapter}
                  </span>
                </div>

                {/* Verses */}
                <div className="space-y-4 reading-text">
                  {chapterData.verses.map((verse) => {
                    // Only highlight if this verse is in the book/chapter that has the audio
                    const isCurrentAudioVerse =
                      currentAudioVerse === verse.number &&
                      chapterData.book === audioSourceBook &&
                      chapterData.chapter === audioSourceChapter;

                    return (
                      <p
                        key={verse.number}
                        data-chapter-key={chapterKey}
                        data-verse={verse.number}
                        className={`leading-relaxed transition-colors duration-300 ${
                          isCurrentAudioVerse ? "bg-accent/50 -mx-2 px-2 py-1 rounded" : ""
                        }`}
                      >
                        {verse.number > 0 && (
                          <span className="text-muted-foreground text-sm mr-3 select-none font-sans">
                            {verse.number}
                          </span>
                        )}
                        <span
                          className={`text-base sm:text-lg ${verse.number === 0 ? "italic text-muted-foreground text-center block py-8" : ""}`}
                        >
                          {verse.text}
                        </span>
                      </p>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* Bottom scroll trigger */}
        <div ref={observerTargetBottom} className="h-4" />
      </div>
    </div>
  );
}
