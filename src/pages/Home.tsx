import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { PWAInstallPrompt } from '@/components/pwa-install-prompt';
import { BookOpen, Volume2, Bookmark } from 'lucide-react';

interface LastPosition {
  testament: string;
  book: string;
  chapter: number;
  bookName: string;
}

export default function Home() {
  const navigate = useNavigate();
  const [lastPosition, setLastPosition] = useState<LastPosition | null>(null);

  useEffect(() => {
    // Load last reading position from localStorage
    const saved = localStorage.getItem('ortho-bible-last-position');
    if (saved) {
      try {
        setLastPosition(JSON.parse(saved));
      } catch {
        // Invalid data, ignore
      }
    }
  }, []);

  const handleReadNow = () => {
    if (lastPosition) {
      navigate(`/${lastPosition.testament}/${lastPosition.book}/${lastPosition.chapter}`);
    } else {
      // Default to Matthew 1 if no saved position
      navigate('/new/matthew/1');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-2xl w-full">
          <div className="text-center space-y-8">
            <div className="flex flex-col items-center gap-6">
              <Logo className="w-32 h-32 sm:w-40 sm:h-40 text-foreground" />
              <div>
                <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-3">
                  Orthodox Reader
                </h1>
                <p className="text-muted-foreground text-lg sm:text-xl">
                  New King James Version
                </p>
              </div>
            </div>

            <Button
              onClick={handleReadNow}
              size="lg"
              className="text-md px-6 py-4 h-auto"
            >
              {lastPosition ? (
                <>Continue Reading · {lastPosition.bookName} {lastPosition.chapter}</>
              ) : (
                <>Read Now</>
              )}
            </Button>

            {/* Feature highlights for first-time users */}
            {!lastPosition && (
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
                <div className="flex gap-3">
                  <BookOpen className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Continuous Reading</h3>
                    <p className="text-xs text-muted-foreground">
                      Seamlessly scroll through chapters and books
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Volume2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Audio Narration</h3>
                    <p className="text-xs text-muted-foreground">
                      Listen with synchronized text tracking
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Bookmark className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-sm mb-1">Auto-Save Position</h3>
                    <p className="text-xs text-muted-foreground">
                      Pick up right where you left off
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <PWAInstallPrompt />

      <footer className="py-6 text-center text-xs text-muted-foreground">
        Orthodox Reader | built by orthofox | 2024-2025
      </footer>
    </div>
  );
}
