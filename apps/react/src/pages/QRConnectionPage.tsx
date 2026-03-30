import { useEffect } from "react"
import { Card } from "@/components/ui/card"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Alert01Icon,
  Loading02Icon
} from "@hugeicons/core-free-icons"
import { useWaStore } from "@/store/WaStore"
import { useWaSocket } from "@/hooks/useWaSocket"

export const QRConnectionPage = () => {
  const { status, qrCode, error } = useWaStore();
  const { initialize } = useWaSocket();

  useEffect(() => {
    if (status === 'idle') {
      initialize();
    }
  }, [status, initialize]);

  return (
    <div className="min-h-screen bg-container flex items-center justify-center p-4 font-assistant" dir="rtl">
      <div className="w-full max-w-4xl grid md:grid-cols-2 bg-panel rounded-lg shadow-xl overflow-hidden min-h-[500px]">
        {/* Right Side: Instructions */}
        <div className="p-8 md:p-12 space-y-8 flex flex-col justify-center">
          <div className="space-y-4">
            <h1 className="text-3xl font-light text-text-primary">כדי להשתמש במערכת במחשב:</h1>
            <ol className="space-y-6 text-text-secondary text-lg list-decimal list-inside">
              <li>פתחו את האפליקציה בטלפון שלכם.</li>
              <li>הקש על תפריט או הגדרות ובחר מכשירים מקושרים.</li>
              <li>כוון את הטלפון אל המסך כדי לסרוק את הקוד.</li>
            </ol>
          </div>

          <div className="pt-4">
            {status === 'error' ? (
              <div className="flex items-center gap-3 p-5 text-destructive bg-destructive/5 rounded-2xl border border-destructive/20 animate-in fade-in zoom-in duration-300">
                <div className="size-10 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                  <HugeiconsIcon icon={Alert01Icon} className="size-6" />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold">שגיאה בחיבור</span>
                  <span className="text-sm opacity-80">{error}</span>
                </div>
              </div>
            ) : status === 'ready' ? (
              <div className="flex items-center gap-4 p-5 text-green-600 bg-green-50 rounded-2xl border border-green-100 animate-in fade-in zoom-in duration-500">
                <div className="size-10 rounded-full bg-green-500 flex items-center justify-center shrink-0 animate-bounce">
                  <HugeiconsIcon icon={Loading02Icon} className="size-6 text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-xl">מחובר ומוכן!</span>
                  <span className="text-sm opacity-80">מעביר אותך למערכת...</span>
                </div>
              </div>
            ) : status === 'authenticated' ? (
              <div className="flex items-center gap-4 p-5 text-primary bg-primary/5 rounded-2xl border border-primary/10 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="size-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <HugeiconsIcon icon={Loading02Icon} className="size-6 text-white animate-spin" />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-lg">זוהה חיבור!</span>
                  <span className="text-sm opacity-80 italic">מסנכרן אנשי קשר וקבוצות...</span>
                </div>
              </div>
            ) : status === 'initializing' ? (
              <div className="flex items-center gap-3 text-text-secondary p-2">
                <HugeiconsIcon icon={Loading02Icon} className="size-5 animate-spin text-primary" />
                <span className="font-medium">מאתחל את מנוע ה-WhatsApp...</span>
              </div>
            ) : status === 'qr_ready' ? (
              <div className="flex items-center gap-3 text-primary p-2 animate-pulse">
                <HugeiconsIcon icon={Loading02Icon} className="size-5 animate-spin" />
                <span className="font-bold">ממתין לסריקת הקוד...</span>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-text-secondary p-2">
                <HugeiconsIcon icon={Loading02Icon} className="size-5 animate-spin" />
                <span>מתחבר לשרת...</span>
              </div>
            )}
          </div>
        </div>

        {/* Left Side: QR Area */}
        <div className="bg-secondary-bg flex items-center justify-center p-8 border-r md:border-r-0 md:border-l border-border-color relative">
          <Card className="p-4 bg-panel rounded-none border-none shadow-premium w-full max-w-sm">
            <div className="relative aspect-square w-full flex items-center justify-center border-4 border-black group overflow-hidden">
              {qrCode ? (
                <img
                  src={qrCode}
                  alt="WhatsApp QR Code"
                  className="w-full h-full object-contain grayscale contrast-125"
                />
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <HugeiconsIcon icon={Loading02Icon} className="size-12 text-black animate-spin" />
                  <span className="text-sm font-medium text-text-secondary">מפיק קוד QR...</span>
                </div>
              )}
            </div>
          </Card>
        </div>

      </div>
    </div>
  )
}
