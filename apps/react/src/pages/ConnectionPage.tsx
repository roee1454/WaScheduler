import { HugeiconsIcon } from "@hugeicons/react"
import { Loading02Icon } from "@hugeicons/core-free-icons"

export const ConnectionPage = () => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 font-assistant" dir="rtl">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="flex justify-center">
          <HugeiconsIcon icon={Loading02Icon} className="size-16 text-primary animate-spin" />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">מתחבר למערכת...</h1>
          <p className="text-muted-foreground animate-pulse">אנא המתן בזמן שאנו מכינים את סביבת העבודה שלך</p>
        </div>

        <div className="text-xs text-muted-foreground pt-12 uppercase tracking-widest opacity-30">
          Scheduler v1.0.0
        </div>
      </div>
    </div>
  )
}
