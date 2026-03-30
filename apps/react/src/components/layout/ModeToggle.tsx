import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/providers/ThemeProvider"

export function ModeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon"
      className="w-full justify-start gap-2 rounded-md hover:bg-secondary-bg hover:text-text-primary px-3 text-sm h-8 mt-1 font-medium"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      <HugeiconsIcon icon={theme === "dark" ? Sun03Icon : Moon02Icon} className="h-4 w-4 shrink-0" />
      <span className="truncate">{theme === 'dark' ? 'מצב יום' : 'מצב לילה'}</span>
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
