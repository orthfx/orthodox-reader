import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AudioToggleProps {
  isVisible: boolean;
  onToggle: () => void;
}

export function AudioToggle({ isVisible, onToggle }: AudioToggleProps) {
  return (
    <Button variant="outline" size="icon" onClick={onToggle}>
      {isVisible ? (
        <Volume2 className="h-[1.2rem] w-[1.2rem]" />
      ) : (
        <VolumeX className="h-[1.2rem] w-[1.2rem]" />
      )}
      <span className="sr-only">Toggle audio player</span>
    </Button>
  );
}
