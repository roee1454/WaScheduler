import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useMissions, useCreateMission, useDeleteMission, useUpdateMissionStatus } from "@/hooks/useMissions"
import { useWaStore } from "@/store/WaStore"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { MissionSchema } from "@scheduler/schemas"
import type { MissionInput } from "@scheduler/schemas"
import { format } from "date-fns"
import { 
  CalendarIcon, 
  Loader2, 
  Trash2, 
  Pause, 
  Play, 
  AlertCircle, 
  Plus,
  Clock, 
  RefreshCw, 
  ScrollText 
} from "lucide-react"
import { cn } from "@/lib/Utils"
import { MissionStatus, MissionType } from "@scheduler/types"
import { ChatSelector } from "@/components/chat/ChatSelector"
import { CronSelector } from "@/components/automation/CronSelector"
import { useMissionLogs } from "@/hooks/useMissionLogs"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

const StatusMap: Record<MissionStatus, string> = {
  [MissionStatus.PENDING]: "פעיל",
  [MissionStatus.COMPLETED]: "הושלם",
  [MissionStatus.FAILED]: "נכשל",
  [MissionStatus.CANCELLED]: "בוטל",
  [MissionStatus.PROCESSING]: "בביצוע",
}

export const Schedules = () => {
  const { data: missions, isLoading } = useMissions()
  const { mutate: createMission } = useCreateMission()
  const { mutate: deleteMission } = useDeleteMission()
  const { mutate: updateStatus } = useUpdateMissionStatus()
  const { phoneNumber, chats } = useWaStore()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(null)
  const [isLogsOpen, setIsLogsOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const { data: logs, isLoading: isLogsLoading } = useMissionLogs(isLogsOpen ? selectedMissionId : null)

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<MissionInput>({
    resolver: zodResolver(MissionSchema as any),
    defaultValues: {
      userPhoneNumber: phoneNumber || "",
      targetId: "",
      name: "",
      scheduledTime: new Date(),
      cron: "",
      type: MissionType.ONE_TIME,
      messageContent: "",
      status: MissionStatus.PENDING,
    },
  })

  const onSubmit = (values: any) => {
    if (values.type === MissionType.RECURRING && !values.cron) {
      values.cron = "0 9 * * *";
    }

    createMission(values, {
      onSuccess: () => {
        setIsModalOpen(false)
        reset()
      },
    })
  }

  const handleDelete = () => {
    if (deleteId) {
      deleteMission(deleteId)
      setDeleteId(null)
    }
  }

  const toggleStatus = (id: string, currentStatus: MissionStatus) => {
    const newStatus = currentStatus === MissionStatus.PENDING ? MissionStatus.CANCELLED : MissionStatus.PENDING
    updateStatus({ id, status: newStatus })
  }

  const stats = {
    total: missions?.length || 0,
    active: missions?.filter(m => m.status === MissionStatus.PENDING)?.length || 0,
    completed: missions?.filter(m => m.status === MissionStatus.COMPLETED)?.length || 0,
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary-hover text-white rounded-xl px-6 h-12 shadow-lg shadow-primary/20 gap-2 font-bold">
              <Plus className="size-5" />
              הוסף תזמון חדש
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[700px] h-[85vh] rounded-3xl border-muted-foreground/20 shadow-2xl p-0 overflow-hidden flex flex-col" dir="rtl">
            <div className="p-8 pb-0 shrink-0">
              <DialogHeader className="mb-6">
                <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                  <Clock className="size-6 text-primary" />
                  יצירת תזמון
                </DialogTitle>
                <DialogDescription className="text-right">
                  הגדר תזמון באיזה אופן שאתה רוצה למי שאתה רוצה
                </DialogDescription>
              </DialogHeader>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 flex flex-col min-h-0 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex-1 overflow-y-auto custom-scrollbar" dir="rtl">
                <div className="space-y-6 px-8 py-4 pb-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">שם התזמון</Label>
                      <Input
                        id="name"
                        placeholder="לדוגמה: תזכורת פגישה"
                        {...register("name")}
                        className={cn("rounded-xl border-muted-foreground/20 focus:border-primary h-12", errors.name && "border-destructive")}
                      />
                      {errors.name && <p className="text-[10px] text-destructive flex items-center gap-1 font-medium"><AlertCircle className="size-3" /> {(errors.name as any).message}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="targetId">יעד (קבוצה או איש קשר)</Label>
                      <Controller
                        control={control}
                        name="targetId"
                        render={({ field }) => (
                          <ChatSelector
                            value={field.value}
                            onChange={field.onChange}
                            isMulti={true}
                          />
                        )}
                      />
                      {errors.targetId && <p className="text-[10px] text-destructive flex items-center gap-1 font-medium"><AlertCircle className="size-3" /> {(errors.targetId as any).message}</p>}
                    </div>
                  </div>

                  <div className="p-6 bg-muted/30 rounded-2xl border border-muted-foreground/10 space-y-6">
                    <div className="space-y-2">
                      <Label className="text-sm font-bold">סוג תזמון</Label>
                      <Controller
                        control={control}
                        name="type"
                        render={({ field }) => (
                          <Tabs value={field.value} onValueChange={(v) => field.onChange(v as MissionType)} className="w-full">
                            <TabsList className="grid w-full grid-cols-2 bg-muted/50 p-1 h-12 rounded-xl">
                              <TabsTrigger
                                value={MissionType.ONE_TIME}
                                className="rounded-lg data-[state=active]:bg-background transition-all flex items-center gap-2"
                              >
                                <Clock className="size-4" />
                                חד-פעמי
                              </TabsTrigger>
                              <TabsTrigger
                                value={MissionType.RECURRING}
                                className="rounded-lg data-[state=active]:bg-background transition-all flex items-center gap-2"
                              >
                                <RefreshCw className="size-4" />
                                מחזורי
                              </TabsTrigger>
                            </TabsList>
                          </Tabs>
                        )}
                      />
                    </div>

                    <Controller
                      control={control}
                      name="type"
                      render={({ field: typeField }) => (
                        <>
                          {typeField.value === MissionType.ONE_TIME ? (
                            <div className="space-y-2">
                              <Label className="text-sm font-bold">זמן שליחה</Label>
                              <Controller
                                control={control}
                                name="scheduledTime"
                                render={({ field }) => (
                                  <div className="flex flex-col gap-2">
                                    <Popover>
                                      <PopoverTrigger asChild>
                                        <Button
                                          variant={"outline"}
                                          type="button"
                                          className={cn(
                                            "w-full px-4 text-right font-normal rounded-xl border-muted-foreground/20 h-12 bg-background",
                                            !field.value && "text-muted-foreground",
                                            errors.scheduledTime && "border-destructive"
                                          )}
                                        >
                                          {field.value ? (
                                            format(new Date(field.value), "PPP p")
                                          ) : (
                                            <span>בחר תאריך וזמן</span>
                                          )}
                                          <CalendarIcon className="mr-auto size-4 opacity-50" />
                                        </Button>
                                      </PopoverTrigger>
                                      <PopoverContent className="w-auto p-0 rounded-2xl border-none shadow-2xl" align="start">
                                        <Calendar
                                          mode="single"
                                          selected={field.value ? new Date(field.value) : undefined}
                                          onSelect={field.onChange}
                                          disabled={(date) =>
                                            date < new Date(new Date().setHours(0, 0, 0, 0))
                                          }
                                          initialFocus
                                        />
                                        <div className="p-3 border-t border-muted">
                                          <Input
                                            type="time"
                                            className="rounded-lg h-10"
                                            onChange={(e) => {
                                              const [hours, minutes] = e.target.value.split(':');
                                              const current = field.value ? new Date(field.value) : new Date();
                                              current.setHours(parseInt(hours), parseInt(minutes));
                                              field.onChange(current);
                                            }}
                                            defaultValue={field.value ? format(new Date(field.value), "HH:mm") : format(new Date(), "HH:mm")}
                                          />
                                        </div>
                                      </PopoverContent>
                                    </Popover>
                                  </div>
                                )}
                              />
                            </div>
                          ) : (
                            <Controller
                              control={control}
                              name="cron"
                              render={({ field }) => (
                                <CronSelector
                                  value={field.value || ""}
                                  onChange={field.onChange}
                                  customRegister={register}
                                />
                              )}
                            />
                          )}
                        </>
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="messageContent">תוכן ההודעה</Label>
                    <Textarea
                      id="messageContent"
                      placeholder="מה תרצו לכתוב?"
                      className={cn("min-h-[120px] bg-background rounded-xl border border-muted-foreground/20 p-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none", errors.messageContent && "border-destructive")}
                      {...register("messageContent")}
                    />
                    {errors.messageContent && <p className="text-[10px] text-destructive flex items-center gap-1 font-medium"><AlertCircle className="size-3" /> {(errors.messageContent as any).message}</p>}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 p-8 bg-background border-t border-muted-foreground/10 shrink-0">
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="rounded-xl px-6">
                  ביטול
                </Button>
                <Button type="submit" className="rounded-xl px-10 h-12 font-bold shadow-lg shadow-primary/20 text-white bg-primary hover:bg-primary-hover">
                  תזמן הודעה
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "סה״כ תזמונים", value: stats.total, color: "text-foreground" },
          { label: "פעילים", value: stats.active, color: "text-primary" },
          { label: "הושלמו", value: stats.completed, color: "text-green-500" },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-sm hover:shadow-md transition-shadow bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium uppercase tracking-wider">{stat.label}</CardDescription>
              <CardTitle className={cn("text-3xl font-black", stat.color)}>{stat.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card className="border-none shadow-sm bg-card/50 backdrop-blur-sm overflow-hidden">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-bold">רשימת תזמונים</CardTitle>
          <CardDescription>ניהול כל התזמונים הפעילים וההיסטוריה</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-20 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-muted-foreground text-sm font-medium">טוען תזמונים...</p>
            </div>
          ) : !missions?.length ? (
            <div className="flex flex-col items-center justify-center p-20 text-center gap-2">
              <p className="text-lg font-bold">אין תזמונים עדיין</p>
              <p className="text-muted-foreground text-sm">לחץ על הכפתור למעלה כדי ליצור את התזמון הראשון שלך</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-muted">
                  <TableHead className="text-right font-medium px-6">שם</TableHead>
                  <TableHead className="text-right font-medium px-6">יעד</TableHead>
                  <TableHead className="text-right font-medium px-6">זמן שליחה</TableHead>
                  <TableHead className="text-right font-medium px-6">סטטוס</TableHead>
                  <TableHead className="text-right font-medium px-6">פעולות</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {missions?.map((mission) => (
                  <TableRow key={mission.id} className="group hover:bg-muted/30 transition-colors border-muted p-4">
                    <TableCell className="font-bold px-6">{mission.name}</TableCell>
                    <TableCell className="text-muted-foreground text-xs px-6">
                      {mission.targetId?.split(',').map(id => {
                        const chat = chats?.find(c => c.id === id.trim());
                        return chat?.name || chat?.pushname || id.trim();
                      }).join(', ') || ''}
                    </TableCell>
                    <TableCell className="text-xs font-medium px-6">
                      {mission.type === MissionType.RECURRING ? (
                        <div className="flex items-center gap-1 text-primary">
                          <RefreshCw className="w-3 h-3" />
                          <span>מחזורי: {mission.cron}</span>
                        </div>
                      ) : (
                        mission.scheduledTime ? format(new Date(mission.scheduledTime), "dd/MM/yyyy HH:mm") : "ללא זמן"
                      )}
                    </TableCell>
                    <TableCell className="px-6">
                      <Badge
                        variant="secondary"
                        className={cn(
                          "rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase tracking-tight",
                          mission.status === MissionStatus.PENDING && "bg-blue-500/10 text-blue-500 border-none",
                          mission.status === MissionStatus.COMPLETED && "bg-green-500/10 text-green-500 border-none",
                          mission.status === MissionStatus.FAILED && "bg-destructive/10 text-destructive border-none",
                          mission.status === MissionStatus.CANCELLED && "bg-muted text-muted-foreground border-none"
                        )}
                      >
                        {StatusMap[mission.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-left px-6">
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          type="button"
                          className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"
                          onClick={() => toggleStatus(mission.id, mission.status)}
                          title={mission.status === MissionStatus.PENDING ? "השהה" : "הפעל"}
                        >
                          {mission.status === MissionStatus.PENDING ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          type="button"
                          className="h-8 w-8 rounded-lg hover:bg-blue-500/10 hover:text-blue-500"
                          onClick={() => {
                            setSelectedMissionId(mission.id)
                            setIsLogsOpen(true)
                          }}
                          title="יומן פעילות"
                        >
                          <ScrollText className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          type="button"
                          className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeleteId(mission.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Logs Dialog */}
      <Dialog open={isLogsOpen} onOpenChange={setIsLogsOpen}>
        <DialogContent className="sm:max-w-[600px] h-[70vh] flex flex-col p-0 overflow-hidden rounded-3xl" dir="rtl">
          <div className="p-6 pb-0">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <ScrollText className="size-5 text-primary" />
                יומן פעילות
              </DialogTitle>
              <DialogDescription>
                היסטוריית הביצועים והלוגים עבור תזמון זה
              </DialogDescription>
            </DialogHeader>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-muted/20">
            {isLogsLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="size-6 animate-spin text-primary" />
              </div>
            ) : !logs?.length ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
                <AlertCircle className="size-8 opacity-20" />
                <p className="text-sm font-medium">אין לוגים זמינים עדיין</p>
              </div>
            ) : (
              <div className="space-y-2">
                {logs.map((log) => (
                  <div key={log.id} className="p-3 rounded-xl bg-background border border-muted-foreground/10 text-xs space-y-1 group hover:border-primary/20 transition-colors">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className={cn(
                        "text-[9px] font-black uppercase tracking-tighter px-1.5 py-0 h-4 border-none",
                        log.level === 'error' ? "bg-destructive/10 text-destructive" :
                        log.level === 'warn' ? "bg-yellow-500/10 text-yellow-500" :
                        "bg-blue-500/10 text-blue-500"
                      )}>
                        {log.level}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {format(new Date(log.timestamp), "HH:mm:ss dd/MM")}
                      </span>
                    </div>
                    <p className="font-medium leading-relaxed">{log.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="p-4 border-t bg-background flex justify-end">
            <Button variant="ghost" className="rounded-xl" onClick={() => setIsLogsOpen(false)}>
              סגור
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={(open: boolean) => !open && setDeleteId(null)}>
        <AlertDialogContent className="rounded-3xl border-muted-foreground/20 shadow-2xl p-6" dir="rtl">
          <AlertDialogHeader className="text-right">
            <AlertDialogTitle className="text-xl font-bold">האם אתה בטוח?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              פעולה זו תמחוק את התזמון לצמיתות ולא ניתן יהיה לבטל אותה.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row justify-start gap-3 mt-4">
            <AlertDialogCancel className="mt-0 rounded-xl px-6 h-11">ביטול</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90 text-white rounded-xl px-8 h-11 border-none"
            >
              מחק תזמון
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
