import * as React from "react"
import { useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Zap, Globe, Key, CheckCircle2, AlertCircle, Calendar, ExternalLink } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/Utils"
import api from "@/lib/Api"

export const GoogleServices = () => {
  const [searchParams] = useSearchParams()
  const [config, setConfig] = React.useState<any>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  
  // Local state for editing credentials
  const [clientId, setClientId] = React.useState("")
  const [clientSecret, setClientSecret] = React.useState("")
  const [redirectUri, setRedirectUri] = React.useState("")

  const fetchConfig = async () => {
    try {
      const res = await api.get("/google/config")
      const data = res.data
      setConfig(data)
      setClientId(data.clientId || "")
      setRedirectUri(data.redirectUri || "")
      setIsLoading(false)
    } catch (e) {
      toast.error("נכשלה טעינת הגדרות גוגל")
    }
  }

  React.useEffect(() => {
    fetchConfig()
    if (searchParams.get("success")) {
      toast.success("חיבור לגוגל בוצע בהצלחה!")
    }
  }, [searchParams])

  const handleSaveConfig = async () => {
    setIsSaving(true)
    try {
      await api.post("/google/config", { clientId, clientSecret, redirectUri })
      toast.success("ההגדרות נשמרו בהצלחה")
      fetchConfig()
    } catch (e) {
      toast.error("שגיאה בשמירת ההגדרות")
    } finally {
      setIsSaving(false)
    }
  }

  const handleConnect = async () => {
    try {
      const res = await api.get("/google/auth-url")
      const data = res.data
      if (data.url) {
        window.location.href = data.url
      }
    } catch (e) {
      toast.error("נכשל קבלת כתובת חיבור")
    }
  }

  if (isLoading) return <div className="p-8 text-center text-muted-foreground font-bold">טוען...</div>

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700" dir="rtl">
      <div className="space-y-2">
        <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-3">
          <Globe className="size-8 text-primary" />
          שירותי Google
        </h1>
        <p className="text-muted-foreground font-medium pr-1">
          נהל את האינטגרציות שלך עם שירותי גוגל (יומן, אנשי קשר ועוד).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Step 1: Configuration */}
        <Card className="rounded-[32px] border-muted/50 bg-background/50 backdrop-blur-md overflow-hidden relative group">
          <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <CardHeader className="p-6 relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                <Key className="size-5" />
              </div>
              <CardTitle className="text-xl font-bold">הגדרות API</CardTitle>
            </div>
            <CardDescription className="font-semibold text-right">
              הזן את פרטי ה-OAuth שלך מלוח הבקרה של Google Cloud.
              <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer" className="text-primary hover:underline flex items-center gap-1 mt-1 text-xs">
                 לוח הבקרה של Google <ExternalLink className="size-3" />
              </a>
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-0 space-y-5 relative z-10">
            <div className="space-y-2 text-right">
              <Label className="text-sm font-bold opacity-70">Client ID</Label>
              <Input 
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="הזן Client ID..."
                className="rounded-xl border-muted-foreground/10 h-11 bg-muted/20"
              />
            </div>
            <div className="space-y-2 text-right">
              <Label className="text-sm font-bold opacity-70">Client Secret</Label>
              <Input 
                type="password"
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
                placeholder="הזן Client Secret (יישמר מוצפן)..."
                className="rounded-xl border-muted-foreground/10 h-11 bg-muted/20"
              />
            </div>
            <div className="space-y-2 text-right">
              <Label className="text-sm font-bold opacity-70">Redirect URI</Label>
              <Input 
                value={redirectUri}
                onChange={(e) => setRedirectUri(e.target.value)}
                className="rounded-xl border-muted-foreground/10 h-11 bg-muted/20 font-mono text-xs"
              />
            </div>
            <Button 
              onClick={handleSaveConfig}
              disabled={isSaving}
              className="w-full rounded-xl h-12 font-bold bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20"
            >
              {isSaving ? "שומר..." : "שמור הגדרות API"}
            </Button>
          </CardContent>
        </Card>

        {/* Step 2: Authentication */}
        <Card className="rounded-[32px] border-muted/50 bg-background/50 backdrop-blur-md overflow-hidden relative group">
          <div className="absolute inset-0 bg-linear-to-br from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <CardHeader className="p-6 relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
                <CheckCircle2 className="size-5" />
              </div>
              <CardTitle className="text-xl font-bold">מצב חיבור</CardTitle>
            </div>
            <CardDescription className="font-semibold text-right">
              חבר את החשבון האישי שלך לגוגל כדי להתחיל להשתמש בשירותים.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 pt-0 flex flex-col items-center justify-center space-y-6 flex-1 relative z-10">
            {config?.isConnected ? (
              <div className="flex flex-col items-center gap-4 py-6 text-green-600 animate-in zoom-in-95 duration-500">
                <div className="size-20 rounded-full bg-green-500/10 flex items-center justify-center border-4 border-green-500/20 shadow-inner">
                  <CheckCircle2 className="size-10" />
                </div>
                <div className="text-center">
                  <span className="text-xl font-black">מחובר בהצלחה!</span>
                  <p className="text-sm text-muted-foreground font-bold mt-1 opacity-70">חשבון הגוגל שלך מסונכרן</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4 py-8 text-muted-foreground opacity-70">
                <div className="size-20 rounded-full bg-muted/20 flex items-center justify-center text-muted-foreground/50 border-4 border-muted/30">
                  <AlertCircle className="size-10" />
                </div>
                <span className="text-lg font-bold">לא מחובר</span>
              </div>
            )}

            <Button 
              onClick={handleConnect}
              disabled={!config?.isConfigured}
              className={cn(
                "w-full rounded-2xl h-14 font-black text-lg gap-3 transition-all duration-300",
                config?.isConfigured 
                  ? "bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-500/20" 
                  : "bg-muted text-muted-foreground cursor-not-allowed opacity-50"
              )}
            >
              <Globe className="size-6" />
              {config?.isConnected ? "החלף חשבון / חבר מחדש" : "התחבר עם Google"}
            </Button>
            {!config?.isConfigured && (
              <p className="text-[10px] text-destructive font-black text-center animate-pulse">
                * יש להגדיר Client ID ו-Secret לפני החיבור
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Services Section */}
      {config?.isConnected && (
         <div className="space-y-6 pt-4 animate-in slide-in-from-bottom-4 duration-1000">
            <h2 className="text-2xl font-black text-foreground flex items-center gap-3">
              <Zap className="size-6 text-yellow-500" />
              שירותים פעילים
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="rounded-[28px] border-primary/20 bg-primary/5 p-6 border-2 group hover:border-primary/40 transition-all cursor-pointer">
                  <div className="flex items-start justify-between">
                    <div className="space-y-3">
                      <div className="size-12 rounded-2xl bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform">
                        <Calendar className="size-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-black tracking-tight">Google Calendar</h3>
                        <p className="text-sm text-muted-foreground font-semibold opacity-80 leading-snug">ניהול תורים, יצירת אירועים וסנכרון זמנים ביומן.</p>
                      </div>
                    </div>
                    <div className="bg-green-500/10 text-green-600 text-[10px] font-black px-3 py-1 rounded-full border border-green-500/20">
                      פעיל
                    </div>
                  </div>
                </Card>
            </div>
         </div>
      )}
    </div>
  )
}
