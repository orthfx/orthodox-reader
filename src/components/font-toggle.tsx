import { Type } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useFont } from "@/components/font-provider"

export function FontToggle() {
  const { setFont } = useFont()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <Type className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Toggle font</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setFont("serif")}>
          Serif
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setFont("modern")}>
          Modern Serif
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setFont("sans")}>
          Sans Serif
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setFont("mono")}>
          Monospace
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
