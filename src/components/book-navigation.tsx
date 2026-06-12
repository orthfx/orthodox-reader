import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { bibleBooks } from "@/data/bibleBooks";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface BookNavigationProps {
  currentBookName: string;
  currentTestament: string;
  currentBook: string;
  currentChapter: number;
}

export function BookNavigation({
  currentBookName,
  currentTestament,
  currentBook,
  currentChapter,
}: BookNavigationProps) {
  const [selectedTestament, setSelectedTestament] = useState<"old" | "new">(
    currentTestament === "old" ? "old" : "new",
  );
  const [expandedBook, setExpandedBook] = useState<string | null>(currentBook);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  // Update selected testament when current testament changes
  useEffect(() => {
    setSelectedTestament(currentTestament === "old" ? "old" : "new");
  }, [currentTestament]);

  const books = selectedTestament === "old" ? bibleBooks.oldTestament : bibleBooks.newTestament;

  const handleChapterClick = (testament: string, bookSlug: string, chapterNum: number) => {
    navigate(`/${testament}/${bookSlug}/${chapterNum}`);
    setExpandedBook(null); // Collapse expanded book
    setIsOpen(false); // Close dropdown menu
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-1 hover:bg-accent px-2 py-1 rounded-md transition-colors">
          <h1 className="font-semibold">
            {currentBookName} {currentChapter}
          </h1>
          <ChevronDown className="w-4 h-4 ml-1" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        className="w-[90vw] max-w-md max-h-[70vh] overflow-y-auto"
      >
        {/* Testament Tabs */}
        <div className="sticky top-0 bg-popover border-b flex">
          <button
            onClick={() => setSelectedTestament("old")}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              selectedTestament === "old"
                ? "text-foreground border-b-2 border-foreground"
                : "text-muted-foreground"
            }`}
          >
            Old Testament
          </button>
          <button
            onClick={() => setSelectedTestament("new")}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              selectedTestament === "new"
                ? "text-foreground border-b-2 border-foreground"
                : "text-muted-foreground"
            }`}
          >
            New Testament
          </button>
        </div>

        {/* Books List */}
        <div className="py-2">
          {books.map((book) => {
            const isExpanded = expandedBook === book.slug;
            const hasChapters = book.chaptersAvailable.length > 0;
            const isCurrentBook =
              currentBook === book.slug &&
              selectedTestament === (currentTestament === "old" ? "old" : "new");

            return (
              <div key={book.slug} className="border-b last:border-b-0">
                {/* Book Name */}
                <button
                  onClick={() => setExpandedBook(isExpanded ? null : book.slug)}
                  className={`w-full text-left px-3 py-2 hover:bg-accent transition-colors flex items-center justify-between ${
                    isCurrentBook ? "border-l-4 border-l-primary" : ""
                  }`}
                >
                  <span className="font-medium">{book.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {hasChapters ? `${book.totalChapters} ch` : "Soon"}
                  </span>
                </button>

                {/* Chapter Grid */}
                {isExpanded && hasChapters && (
                  <div className="px-3 pb-3 grid grid-cols-6 gap-2">
                    {Array.from({ length: book.totalChapters }, (_, i) => i + 1).map(
                      (chapterNum) => (
                        <button
                          key={chapterNum}
                          onClick={() =>
                            handleChapterClick(selectedTestament, book.slug, chapterNum)
                          }
                          className={`py-1.5 text-sm rounded transition-colors ${
                            currentBook === book.slug && currentChapter === chapterNum
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-accent"
                          }`}
                        >
                          {chapterNum}
                        </button>
                      ),
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
