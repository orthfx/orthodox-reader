import { Settings as SettingsIcon, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSettings } from "@/components/settings-provider";
import { useNavigate } from "react-router-dom";

export function SettingsToggle() {
  const { settings, updateSetting } = useSettings();
  const navigate = useNavigate();

  const handleResetApp = () => {
    if (
      confirm(
        "Reset app and clear all data? This will clear your reading position, settings, and preferences.",
      )
    ) {
      // Clear localStorage
      localStorage.clear();

      // Clear all caches to reset PWA state
      if ("caches" in window) {
        caches.keys().then((names) => {
          names.forEach((name) => caches.delete(name));
        });
      }

      // Navigate and reload
      navigate("/");
      window.location.reload();
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <SettingsIcon className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Settings</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 max-h-[80vh] overflow-y-auto">
        <div className="p-4 space-y-6">
          {/* Display Settings */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm">Display Settings</h3>
            <SettingItem
              label="Red Letter"
              checked={settings.redLetter}
              onChange={(checked) => updateSetting("redLetter", checked)}
            />
            <SettingItem
              label="Headings"
              checked={settings.headings}
              onChange={(checked) => updateSetting("headings", checked)}
            />
            <SettingItem
              label="Verse Numbers"
              checked={settings.verseNumbers}
              onChange={(checked) => updateSetting("verseNumbers", checked)}
            />
            <SettingItem
              label="Footnotes"
              checked={settings.footnotes}
              onChange={(checked) => updateSetting("footnotes", checked)}
            />
            <SettingItem
              label="Crossrefs"
              checked={settings.crossrefs}
              onChange={(checked) => updateSetting("crossrefs", checked)}
            />
            <SettingItem
              label="Personal Notes"
              checked={settings.personalNotes}
              onChange={(checked) => updateSetting("personalNotes", checked)}
            />
            <SettingItem
              label="My Highlights"
              checked={settings.myHighlights}
              onChange={(checked) => updateSetting("myHighlights", checked)}
            />
          </div>

          {/* Layout Settings */}
          <div className="space-y-3 pt-3 border-t">
            <h3 className="font-semibold text-sm">Layout Settings</h3>
            <SettingItem
              label="Book Illustrations"
              checked={settings.bookIllustrations}
              onChange={(checked) => updateSetting("bookIllustrations", checked)}
            />
            <SettingItem
              label="Justified Text"
              checked={settings.justifiedText}
              onChange={(checked) => updateSetting("justifiedText", checked)}
            />
            <SettingItem
              label="Verse-by-Verse"
              checked={settings.verseByVerse}
              onChange={(checked) => updateSetting("verseByVerse", checked)}
            />
            <SettingItem
              label="Infinite Scrolling"
              checked={settings.infiniteScrolling}
              onChange={(checked) => updateSetting("infiniteScrolling", checked)}
            />
          </div>

          {/* Copy and Paste Settings */}
          <div className="space-y-3 pt-3 border-t">
            <h3 className="font-semibold text-sm">Copy and Paste Settings</h3>
            <SettingItem
              label="Retain Headings"
              checked={settings.retainHeadings}
              onChange={(checked) => updateSetting("retainHeadings", checked)}
            />
            <SettingItem
              label="Retain Verse Numbers"
              checked={settings.retainVerseNumbers}
              onChange={(checked) => updateSetting("retainVerseNumbers", checked)}
            />
            <SettingItem
              label="Retain Footnotes"
              checked={settings.retainFootnotes}
              onChange={(checked) => updateSetting("retainFootnotes", checked)}
            />
            <SettingItem
              label="Retain Crossrefs"
              checked={settings.retainCrossrefs}
              onChange={(checked) => updateSetting("retainCrossrefs", checked)}
            />
          </div>

          {/* Reset App */}
          <div className="pt-3 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetApp}
              className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset App & Clear Data
            </Button>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SettingItem({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between cursor-pointer group">
      <span className="text-sm group-hover:text-foreground transition-colors">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-5 h-5 rounded border-2 border-input bg-background checked:bg-primary checked:border-primary cursor-pointer transition-colors"
      />
    </label>
  );
}
