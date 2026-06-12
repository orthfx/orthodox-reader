import { Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/theme-provider";
import { FontProvider } from "@/components/font-provider";
import { SettingsProvider } from "@/components/settings-provider";
import Home from "./pages/Home";
import ChapterView from "./pages/ChapterView";

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <FontProvider defaultFont="modern" storageKey="ortho-bible-font">
        <SettingsProvider storageKey="ortho-bible-settings">
          <div className="min-h-screen relative">
            {/* Routes */}
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/:testament/:book/:chapter" element={<ChapterView />} />
            </Routes>
          </div>
        </SettingsProvider>
      </FontProvider>
    </ThemeProvider>
  );
}

export default App;
