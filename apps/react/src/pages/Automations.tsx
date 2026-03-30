import * as React from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog"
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
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { 
  useAutomations, 
  useCreateAutomation, 
  useUpdateAutomation, 
  useDeleteAutomation 
} from "@/hooks/useAutomations"
import { 
  Zap, Plus, Trash2, MessageSquare, 
  CheckCircle2, Users, User, Globe, Target,
  ArrowRight
} from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/Utils"
import { AutomationTriggerType } from "@scheduler/types"
import { useWaStore } from "@/store/WaStore"
import { ChatSelector } from "@/components/chat/ChatSelector"
import { TRIGGER_MAP } from "@/lib/automation-metadata"

const MiniFlow = ({ automation }: { automation: any }) => {
  const trigger = TRIGGER_MAP[automation?.trigger?.type] || { icon: Zap };
  const conditionCount = automation?.conditions?.length || 0;
  const actionCount = automation?.actions?.length || 0;

  return (
    <div className="flex items-center gap-2 py-4 px-2 overflow-hidden">
      <div className="flex flex-col items-center gap-1 shrink-0">
        <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
          <trigger.icon className="size-4" />
        </div>
        <span className="text-[8px] font-black uppercase text-primary/70">הדק</span>
      </div>
      
      <ArrowRight className="size-3 text-muted-foreground/30 shrink-0" />
      
      <div className="flex flex-col items-center gap-1 shrink-0">
        <div className={cn(
          "p-2 rounded-xl border transition-colors",
          conditionCount > 0 ? "bg-blue-500/10 text-blue-500 border-blue-500/20" : "bg-muted text-muted-foreground/40 border-transparent"
        )}>
          <CheckCircle2 className="size-4" />
        </div>
        <span className="text-[8px] font-black uppercase text-muted-foreground/70">
          {conditionCount} תנאים
        </span>
      </div>

      <ArrowRight className="size-3 text-muted-foreground/30 shrink-0" />

      <div className="flex flex-col items-center gap-1 shrink-0">
        <div className={cn(
          "p-2 rounded-xl border transition-colors",
          actionCount > 0 ? "bg-green-500/10 text-green-600 border-green-500/20" : "bg-muted text-muted-foreground/40 border-transparent"
        )}>
          <Zap className="size-4" />
        </div>
        <span className="text-[8px] font-black uppercase text-muted-foreground/70">
          {actionCount} פעולות
        </span>
      </div>
    </div>
  )
}

export const Automations = () => {
  const navigate = useNavigate()
  const [isCreateOpen, setIsCreateOpen] = React.useState(false)
  const [newName, setNewName] = React.useState("")
  const [targetScope, setTargetScope] = React.useState<"all" | "all_groups" | "all_contacts" | "specific">("all")
  const [newTargetId, setNewTargetId] = React.useState("")
  const [deleteId, setDeleteId] = React.useState<string | null>(null)
  
  const { data: automations, isLoading } = useAutomations()
  const { chats, contacts } = useWaStore()
  const createMutation = useCreateAutomation()
  const updateMutation = useUpdateAutomation()
  const deleteMutation = useDeleteAutomation()

  const handleCreate = async () => {
    if (!newName) return
    const finalTargetId = targetScope === "specific" ? newTargetId : targetScope;
    
    const result = await createMutation.mutateAsync({
      name: newName,
      targetId: finalTargetId,
      trigger: { type: AutomationTriggerType.MESSAGE_RECEIVED },
      conditions: [],
      actions: [],
      enabled: true,
      allowSelf: false,
    })
    setIsCreateOpen(false)
    setNewName("")
    setTargetScope("all")
    navigate(`/automations/${result.id}`)
  }

  const handleDelete = () => {
    if (deleteId) {
      deleteMutation.mutate(deleteId)
      setDeleteId(null)
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700" dir="rtl">
      <div className="flex justify-start">
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary-hover text-white rounded-xl px-6 h-12 shadow-lg shadow-primary/20 gap-2 font-bold transition-all hover:scale-105 active:scale-95">
              <Plus className="size-5" />
              אוטומציה חדשה
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px] rounded-3xl border-muted-foreground/20 shadow-2xl p-6 overflow-hidden" dir="rtl">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <Zap className="size-6 text-primary" />
                יצירת אוטומציה חדשה
              </DialogTitle>
              <DialogDescription className="text-right">
                תן שם לאוטומציה ובחר יעד. לאחר מכן תוכל לבנות את הלוגיקה בעורך הוויזואלי.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div className="space-y-2 text-right">
                <Label htmlFor="create-name" className="text-sm font-bold">שם האוטומציה</Label>
                <Input 
                  id="create-name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="למשל: ברוכים הבאים לקבוצה"
                  className="rounded-xl border-muted-foreground/10 h-12 bg-muted/20"
                />
              </div>

              <div className="space-y-3 text-right">
                <Label className="text-sm font-bold">על מי להכיל את האוטומציה?</Label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'all', label: 'כולם', icon: Globe, desc: 'כל ההודעות הנכנסות' },
                    { id: 'all_groups', label: 'קבוצות', icon: Users, desc: 'הודעות מקבוצות בלבד' },
                    { id: 'all_contacts', label: 'אנשי קשר', icon: User, desc: 'הודעות מפרטיים בלבד' },
                    { id: 'specific', label: 'ספציפי', icon: Target, desc: 'צאט או קבוצה מסוימים' },
                  ].map((opt) => {
                    const Icon = opt.icon;
                    const isSelected = targetScope === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTargetScope(opt.id as any)}
                        className={cn(
                          "flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all duration-300 gap-2 text-center relative overflow-hidden group",
                          isSelected 
                            ? "border-primary bg-primary/5 shadow-lg shadow-primary/10" 
                            : "border-muted-foreground/10 bg-muted/20 hover:border-muted-foreground/20 hover:bg-muted/30"
                        )}
                      >
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 flex items-center justify-center">
                            <CheckCircle2 className="size-3 text-primary fill-primary/10" />
                          </div>
                        )}
                        <div className={cn(
                          "p-2 rounded-xl transition-all duration-300 group-hover:scale-110",
                          isSelected ? "bg-primary text-white" : "bg-muted-foreground/10 text-muted-foreground"
                        )}>
                          <Icon className="size-5" />
                        </div>
                        <div className="space-y-0.5">
                          <div className={cn("text-xs font-bold leading-none", isSelected ? "text-primary" : "text-foreground")}>
                            {opt.label}
                          </div>
                          <div className="text-[9px] text-muted-foreground font-semibold opacity-70 border-none bg-transparent">
                            {opt.desc}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
                
                {targetScope === "specific" && (
                  <div className="pt-2 animate-in fade-in slide-in-from-top-2 duration-300">
                    <ChatSelector 
                      value={newTargetId}
                      onChange={setNewTargetId}
                      isMulti={true}
                    />
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="gap-3 sm:justify-start pt-4">
              <Button 
                onClick={handleCreate}
                disabled={!newName || (targetScope === "specific" && !newTargetId)}
                className="flex-1 rounded-xl h-12 font-bold shadow-lg shadow-primary/20 text-white"
              >
                המשך לעורך הוויזואלי
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => setIsCreateOpen(false)}
                className="rounded-xl h-12"
              >
                ביטול
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-[200px] rounded-[28px] bg-background/50" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {automations?.map((a) => {
            const target = a.targetId === "all" 
              ? { name: "כולם", icon: Users } 
              : a.targetId === "all_groups"
              ? { name: "כל הקבוצות", icon: Users }
              : a.targetId === "all_contacts"
              ? { name: "כל אנשי הקשר", icon: User }
              : (() => {
                  const found = [...(chats || []), ...(contacts || [])].find(c => c.id === a.targetId);
                  return found ? { 
                    name: ('name' in found && found.name) || 
                          ('pushname' in found && found.pushname) || 
                          ('formattedTitle' in found && found.formattedTitle) || 
                          ('formattedName' in found && found.formattedName) || 
                          found.id,
                    icon: ('isGroup' in found && found.isGroup) ? Users : User
                  } : { name: a.targetId, icon: MessageSquare };
                })();

            const TargetIcon = target.icon;

            return (
              <Card 
                key={a.id} 
                dir="rtl" 
                onClick={() => navigate(`/automations/${a.id}`)}
                className={cn(
                  "flex flex-col relative overflow-hidden rounded-[24px] border border-muted/50 bg-card/60 backdrop-blur-md group cursor-pointer transition-all duration-500 hover:border-primary/40 hover:bg-card hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5",
                  !a.enabled && "opacity-70 grayscale-[0.3]"
                )}
              >
                <CardHeader className="p-5 pb-0 relative z-10 flex flex-row items-start justify-between gap-4 space-y-0">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-lg w-fit">
                      <TargetIcon className="size-3" />
                      <span className="truncate max-w-[100px]">{target.name}</span>
                    </div>
                    <CardTitle className="text-lg font-black tracking-tight leading-tight transition-colors duration-300 truncate">
                      {a.name}
                    </CardTitle>
                  </div>
                  <Switch 
                    checked={a.enabled} 
                    onCheckedChange={(checked: boolean) => {
                      const event = window.event as any;
                      if (event) event.stopPropagation();
                      updateMutation.mutate({ id: a.id, data: { enabled: checked } });
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="data-[state=checked]:bg-primary scale-90"
                  />
                </CardHeader>

                <CardContent className="p-5 relative z-10">
                  <div className="bg-muted/30 rounded-2xl border border-muted-foreground/5 p-1">
                    <MiniFlow automation={a} />
                  </div>
                </CardContent>

                <CardFooter className="p-3 pt-0 relative z-10 mt-auto flex justify-between items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="flex-1 rounded-xl h-10 text-[10px] text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all duration-300 font-black uppercase tracking-widest gap-2 bg-transparent border-none shadow-none"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteId(a.id);
                      }}
                    >
                      <Trash2 className="size-3.5" />
                      מחיקה
                    </Button>
                    <div className="p-2 rounded-xl bg-primary/10 text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <ArrowRight className="size-4 rotate-180" />
                    </div>
                </CardFooter>
              </Card>
            )
          })}

          {!automations?.length && (
            <div className="col-span-full py-24 flex flex-col items-center justify-center text-center space-y-5 bg-background/50 backdrop-blur-sm rounded-[32px] border-2 border-dashed border-muted-foreground/20">
              <div className="size-20 bg-primary/5 rounded-full flex items-center justify-center mb-2">
                <Zap className="size-10 text-primary/60" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black tracking-tight text-foreground/80">אין אוטומציות פעילות</h3>
                <p className="text-muted-foreground font-medium">צור את האוטומציה הראשונה שלך בלחיצה על הכפתור למעלה</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={(open: boolean) => !open && setDeleteId(null)}>
        <AlertDialogContent className="rounded-3xl border-muted-foreground/20 shadow-2xl p-6" dir="rtl">
          <AlertDialogHeader className="text-right">
            <AlertDialogTitle className="text-xl font-bold">מחיקת אוטומציה</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              האם אתה בטוח שברצונך למחוק אוטומציה זו? פעולה זו היא לצמיתות.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row justify-start gap-3 mt-4">
            <AlertDialogCancel className="mt-0 rounded-xl px-6 h-11">ביטול</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90 text-white rounded-xl px-8 h-11 border-none"
            >
              מחיקה
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
