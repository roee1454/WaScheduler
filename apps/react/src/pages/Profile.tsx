import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useWaStore } from "@/store/WaStore"
import { cn } from "@/lib/Utils"
import { io } from "socket.io-client"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Settings01Icon,
  Notification01Icon,
  ShieldCheck,
  RefreshDotIcon,
  Logout01Icon,
  GlobeIcon,
  PenTool01Icon,
} from "@hugeicons/core-free-icons"


import { CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Card } from "@/components/ui/card"


export const Profile = () => {
  const { name, phoneNumber, imgThumbnail, isContactSyncCompleted, reset, status } = useWaStore()

  const handleDisconnect = () => {
    const socket = io({ transports: ['websocket'] });
    socket.emit('disconnect_wa');
    reset();
    setTimeout(() => socket.disconnect(), 1000);
  }


  const getStatusLabel = () => {
    switch (status) {
      case 'ready':
      case 'connected':
        return 'מחובר - WhatsApp Web';
      case 'qr_ready':
        return 'מחכה לסריקה';
      case 'initializing':
        return 'מתחבר...';
      case 'error':
        return 'שגיאת חיבור';
      default:
        return 'לא מחובר';
    }
  }

  return (
    <div className="p-2 sm:p-0 space-y-8 animate-in fade-in duration-700" dir="rtl">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Section: Profile & Connection */}
        <div className="lg:col-span-7 h-full animate-in fade-in slide-in-from-right-4 duration-700">
          <Card className="h-full flex flex-col">
            <CardHeader className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-right">
              <Avatar className="h-24 w-24 border-2 border-muted shadow-sm shrink-0">
                <AvatarImage src={imgThumbnail || "https://github.com/shadcn.png"} alt="Profile" />
                <AvatarFallback>{name?.[0] || 'מש'}</AvatarFallback>
              </Avatar>
              <div className="space-y-4 flex-1">
                <div className="space-y-1">
                  <CardTitle className="text-2xl font-bold">{name || 'ישראל ישראלי'}</CardTitle>
                  <CardDescription className="text-base text-foreground font-medium" dir="ltr">
                    <span className="block w-full text-center sm:text-right">{phoneNumber ? `+${phoneNumber}` : 'לא מחובר'}</span>
                  </CardDescription>
                </div>
                <div className="flex gap-2 justify-center sm:justify-start">
                  <Badge className={cn(
                    "bg-primary hover:bg-primary/90 text-white",
                    status !== 'ready' && status !== 'connected' && "bg-muted text-muted-foreground"
                  )}>
                    {getStatusLabel()}
                  </Badge>
                  {!!isContactSyncCompleted && (
                    <Badge variant="outline" className="border-green-500 text-green-600 bg-green-50 dark:bg-green-500/10 dark:text-green-400">אנשי קשר מסונכרנים</Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 flex-1">
              <div className="pt-6 border-t border-border-color/50">
                <div className="flex items-center gap-2 mb-3">
                  <HugeiconsIcon icon={ShieldCheck} className="size-5 text-primary" />
                  <h3 className="text-lg font-bold">אודות החיבור</h3>
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed bg-muted/30 p-4 rounded-lg border border-dashed border-border-color">
                  החשבון מחובר ומסונכרן בהצלחה למערכת. השתמש בטלפון כדי להתנתק או דרך המערכת במקרה הצורך.
                  וודא שהטלפון הנייד שלך תמיד מחובר לאינטרנט כדי שהמערכת תוכל לשלוח הודעות ללא תקלות.
                </p>
              </div>
            </CardContent>

            <CardFooter className="gap-4 pt-6 border-t border-border-color/50 mt-auto">
              <Button variant="outline" className="flex-1 border-primary text-primary hover:bg-primary/10 transition-colors" dir="rtl">
                <HugeiconsIcon icon={RefreshDotIcon} className="size-4 ml-2" />
                סנכרן מחדש
              </Button>
              <Button variant="destructive" onClick={handleDisconnect} className="flex-1 transition-colors" dir="rtl">
                <HugeiconsIcon icon={Logout01Icon} className="size-4 ml-2" />
                התנתק מהמערכת
              </Button>
            </CardFooter>
          </Card>
        </div>



        {/* Sidebar Section: System Settings & Notifications */}
        <div className="lg:col-span-5 space-y-6 animate-in fade-in slide-in-from-left-4 duration-700">
          <Card className="border-none shadow-premium bg-panel">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                  <HugeiconsIcon icon={Settings01Icon} className="size-5" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold">הגדרות מערכת</CardTitle>
                  <CardDescription>נהל את זהות הבוט והתראות</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-text-primary mb-1">
                    <HugeiconsIcon icon={PenTool01Icon} className="size-4 text-text-secondary" />
                    <Label htmlFor="system-name">שם המערכת</Label>
                  </div>
                  <Input id="system-name" placeholder="לדוגמה: בוט הצוות" defaultValue="מתזמן" className="bg-secondary-bg border-border-color focus:ring-primary/20" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-text-primary mb-1">
                    <HugeiconsIcon icon={GlobeIcon} className="size-4 text-text-secondary" />
                    <Label htmlFor="webhook-url">כתובת Webhook</Label>
                  </div>
                  <Input id="webhook-url" placeholder="https://your-server.com/webhook" dir="ltr" className="bg-secondary-bg border-border-color focus:ring-primary/20" />
                </div>
                <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-6 rounded-xl shadow-lg shadow-primary/20 transition-all">
                  שמור שינויים
                </Button>
              </div>

              <div className="pt-6 border-t border-border-color/50 space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <HugeiconsIcon icon={Notification01Icon} className="size-4 text-primary" />
                  <span className="text-sm font-bold text-text-primary uppercase tracking-wider">התראות דחיפה</span>
                </div>
                <div className="space-y-4 bg-secondary-bg/50 p-4 rounded-xl border border-border-color">
                  {[
                    { label: "תזמונים שנשלחו", id: "notif-sent" },
                    { label: "שגיאות בתזמון", id: "notif-fail" },
                    { label: "הצטרפות לקבוצות", id: "notif-join" },
                  ].map((item) => (
                    <div key={item.id} className="flex items-center justify-between">
                      <Label htmlFor={item.id} className="text-sm font-medium cursor-pointer text-text-primary">{item.label}</Label>
                      <Switch id={item.id} defaultChecked className="data-[state=checked]:bg-primary" />
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="p-6 rounded-2xl bg-primary text-white space-y-3 relative overflow-hidden group shadow-xl shadow-primary/20">
            <HugeiconsIcon icon={ShieldCheck} className="absolute -right-4 -bottom-4 size-32 opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-500" />
            <h3 className="text-lg font-bold relative z-10">אבטחה ופרטיות</h3>
            <p className="text-white/80 text-sm relative z-10 leading-relaxed">
              המערכת שלנו אינה שומרת את תוכן ההודעות שלך. כל המידע נשמר באופן מקומי ומאובטח בשרתים פרטיים.
            </p>
          </div>
        </div>
      </div>
    </div>

  )
}
