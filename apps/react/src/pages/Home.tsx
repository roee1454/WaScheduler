import { useDashboard } from '@/hooks/useDashboard';
import { useWaStore } from '@/store/WaStore';
import { useApiStore } from '@/store/ApiStore';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Zap, 
  MessageSquare, 
  Activity, 
  RefreshCcw, 
  Link as LinkIcon, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  ExternalLink,
  Server,
  Wifi,
  WifiOff
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { he } from 'date-fns/locale';
import { cn } from '@/lib/Utils';
import { io } from 'socket.io-client';
import { Skeleton } from '@/components/ui/skeleton';

export const Home = () => {
  const { data: stats, isLoading: isStatsLoading } = useDashboard();
  const { status, phoneNumber, isSyncing } = useWaStore();
  const { isApiOffline } = useApiStore();
  const queryClient = useQueryClient();

  const handleReconnect = () => {
    const socket = io({ transports: ['websocket'] });
    socket.emit('initialize_wa');
    setTimeout(() => socket.disconnect(), 1000);
  };

  const getStatusLabel = () => {
    switch (status) {
      case 'ready':
      case 'connected':
      case 'authenticated':
        return { label: 'מחובר', color: 'text-green-500', bg: 'bg-green-500/10', icon: CheckCircle2 };
      case 'qr_ready':
        return { label: 'מחכה לסריקה', color: 'text-yellow-500', bg: 'bg-yellow-500/10', icon: Clock };
      case 'initializing':
        return { label: 'מתחבר...', color: 'text-blue-500', bg: 'bg-blue-500/10', icon: RefreshCcw };
      case 'error':
        return { label: 'שגיאה', color: 'text-destructive', bg: 'bg-destructive/10', icon: AlertCircle };
      default:
        return { label: 'לא מחובר', color: 'text-muted-foreground', bg: 'bg-muted', icon: LinkIcon };
    }
  };

  const statusInfo = getStatusLabel();
  const StatusIcon = statusInfo.icon;

  return (
    <div className="space-y-8 animate-in fade-in duration-700" dir="rtl">

      {/* Top Stats and Connection */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 flex flex-col gap-6">
          {/* WhatsApp Connection Status Card */}
          <Card className="border-none shadow-premium bg-card/50 backdrop-blur-md overflow-hidden relative group">
            <div className={cn("absolute inset-0 opacity-5 transition-opacity duration-700 group-hover:opacity-10", statusInfo.bg)} />
            <CardHeader className="pb-4 relative z-10">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <LinkIcon className="size-5 text-primary" />
                תקשורת עם וואצאפ
              </CardTitle>
            </CardHeader>
          <CardContent className="space-y-6 relative z-10">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-muted-foreground/10">
              <div className="flex items-center gap-3">
                <div className={cn("p-2 rounded-xl transition-transform duration-500 group-hover:rotate-12", statusInfo.bg, statusInfo.color)}>
                  <StatusIcon className={cn("size-6", status === 'initializing' && "animate-spin")} />
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-bold">{statusInfo.label}</div>
                  <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest" dir="ltr">
                    {phoneNumber ? `+${phoneNumber}` : 'No device linked'}
                  </div>
                </div>
              </div>
              {isSyncing && (
                <Badge variant="secondary" className="bg-blue-500/10 text-blue-500 border-none animate-pulse">
                  מסנכרן...
                </Badge>
              )}
            </div>

            <Button 
              onClick={handleReconnect}
              className="w-full rounded-xl h-11 bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20 font-bold gap-2 border-none"
            >
              <RefreshCcw className="size-4" />
              סנכרן ווצאפ 
            </Button>
          </CardContent>
        </Card>

        {/* API Backend Status Card */}
        <Card className="border-none shadow-premium bg-card/50 backdrop-blur-md overflow-hidden relative group">
          <div className={cn("absolute inset-0 opacity-5 transition-opacity duration-700 group-hover:opacity-10", isApiOffline ? "bg-destructive/10" : "bg-green-500/10")} />
          <CardHeader className="pb-4 relative z-10">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              <Server className="size-5 text-blue-500" />
              תקשורת עם השרת 
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 relative z-10">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-muted/30 border border-muted-foreground/10">
              <div className="flex items-center gap-3">
                <div className={cn("p-2 rounded-xl transition-transform duration-500 group-hover:rotate-12", isApiOffline ? "bg-destructive/10 text-destructive" : "bg-green-500/10 text-green-500")}>
                  {isApiOffline ? <WifiOff className="size-6" /> : <Wifi className="size-6" />}
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-bold">{isApiOffline ? 'מנותק מהשרת' : 'מחובר ויציב'}</div>
                  <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest" dir="ltr">
                    HTTP POLLING
                  </div>
                </div>
              </div>
            </div>

            <Button 
              onClick={() => queryClient.invalidateQueries()}
              variant="outline"
              className={cn("w-full rounded-xl h-11 font-bold gap-2", isApiOffline ? "border-destructive text-destructive hover:bg-destructive/10" : "border-muted-foreground/20")}
            >
              <RefreshCcw className={cn("size-4", isStatsLoading && "animate-spin")} />
              בדוק זמינות שרת
            </Button>
          </CardContent>
        </Card>
      </div>

        {/* Analytics Summary */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Card className="border-none shadow-sm bg-card/50 backdrop-blur-md group hover:shadow-md transition-all duration-500">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground">אוטומציות חכמות</CardDescription>
                <Zap className="size-4 text-primary opacity-50 group-hover:scale-125 transition-transform" />
              </div>
              <CardTitle className="text-3xl font-black">
                {isStatsLoading ? <Skeleton className="h-9 w-16" /> : (stats?.automations?.active ?? 0)}
                <span className="text-sm font-bold text-muted-foreground mr-2">פעילות</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground font-medium">
                סה״כ {stats?.automations?.total || 0} אוטומציות מוגדרות במערכת
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-card/50 backdrop-blur-md group hover:shadow-md transition-all duration-500">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-bold uppercase tracking-widest text-muted-foreground">הודעות מתוזמנות</CardDescription>
                <MessageSquare className="size-4 text-blue-500 opacity-50 group-hover:scale-125 transition-transform" />
              </div>
              <CardTitle className="text-3xl font-black">
                {isStatsLoading ? <Skeleton className="h-9 w-16" /> : (stats?.missions?.active ?? 0)}
                <span className="text-sm font-bold text-muted-foreground mr-2">בתור</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground font-medium">
                סה״כ {stats?.missions?.total || 0} משימות בניהול והיסטוריה
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="size-5 text-primary" />
            <h2 className="text-xl font-bold">פעילות אחרונה</h2>
          </div>
          <Button variant="ghost" size="sm" className="text-primary font-bold gap-1 rounded-xl">
            הצג הכל
            <ExternalLink className="size-3" />
          </Button>
        </div>

        <Card className="border-none shadow-premium bg-card/30 backdrop-blur-sm overflow-hidden">
          <CardContent className="p-0">
            {isStatsLoading ? (
              <div className="p-8 space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-2xl" />)}
              </div>
            ) : !stats?.recentActivity?.length ? (
              <div className="p-12 text-center space-y-3">
                <div className="size-16 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
                  <Activity className="size-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground font-medium">אין פעילות מתועדת ב-24 השעות האחרונות</p>
              </div>
            ) : (
              <div className="divide-y divide-muted-foreground/10">
                {stats?.recentActivity?.map((activity) => (
                  <div key={activity.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "p-2.5 rounded-xl border transition-all duration-300 group-hover:scale-110",
                        activity.type === 'automation' 
                          ? "bg-primary/10 border-primary/20 text-primary" 
                          : "bg-blue-500/10 border-blue-500/20 text-blue-500"
                      )}>
                        {activity.type === 'automation' ? <Zap className="size-4" /> : <MessageSquare className="size-4" />}
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-sm font-bold flex items-center gap-2">
                          {activity.name}
                          <Badge variant="secondary" className="px-1.5 py-0 text-[9px] font-black uppercase tracking-tighter rounded-md h-4 border-none bg-muted/50">
                            {activity.type === 'automation' ? 'אוטומציה' : 'משימה'}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground font-medium line-clamp-1 opacity-70">
                          {activity.message}
                        </div>
                      </div>
                    </div>
                    <div className="text-[10px] font-bold text-muted-foreground whitespace-nowrap bg-muted/20 px-2 py-1 rounded-lg">
                      {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true, locale: he })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
