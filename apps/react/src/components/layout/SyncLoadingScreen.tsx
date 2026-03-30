import { Loader2, RefreshCw, ShieldCheck, MessageCircle, Users } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useWaStore } from "@/store/WaStore"

export const SyncLoadingScreen = () => {
  const { name, chats, contacts } = useWaStore();



  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-xl font-assistant" dir="rtl">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg p-10 rounded-[2.5rem] bg-card/50 border border-border shadow-2xl space-y-10 text-center relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-primary/50 to-transparent" />

        <div className="relative flex justify-center">
          <div className="absolute inset-0 flex items-center justify-center animate-pulse">
            <div className="w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
          </div>
          <motion.div
            animate={{
              rotate: [0, 10, 0, -10, 0],
              scale: [1, 1.05, 1, 1.05, 1]
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="relative"
          >
            <div className="w-24 h-24 rounded-[2rem] bg-linear-to-br from-primary/20 to-primary/5 border border-primary/30 flex items-center justify-center shadow-inner transform rotate-12">
              <RefreshCw className="w-12 h-12 text-primary animate-spin-slow" />
            </div>
          </motion.div>
        </div>

        <div className="space-y-3 min-h-20">
          <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-linear-to-b from-foreground to-foreground/70">
            מסנכרן נתונים...
          </h2>
          <AnimatePresence mode="wait">
            {name ? (
              <motion.div
                key="welcome-name"
                initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                className="flex items-center justify-center gap-2 text-xl text-primary font-medium"
              >
                <div className="size-2 bg-primary rounded-full animate-pulse" />
                ברוך הבא, {name}
              </motion.div>
            ) : (
              <motion.p
                key="welcome-placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-muted-foreground text-lg"
              >
                אנחנו מכינים את ה-WhatsApp שלך לשימוש...
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <StatItem
            icon={<ShieldCheck className="w-6 h-6 text-green-500" />}
            label="מאובטח"
            value="100%"
            color="green"
          />
          <StatItem
            icon={<Users className="w-6 h-6 text-blue-500" />}
            label="אנשי קשר"
            value={contacts.length > 0 ? contacts.length.toLocaleString() : "..."}
            color="blue"
            isLoaded={contacts.length > 0}
          />
          <StatItem
            icon={<MessageCircle className="w-6 h-6 text-purple-500" />}
            label="צ'אטים"
            value={chats.length > 0 ? chats.length.toLocaleString() : "..."}
            color="purple"
            isLoaded={chats.length > 0}
          />
        </div>

        <div className="pt-4 flex flex-col items-center gap-4">
          <div className="w-full h-1.5 bg-muted/30 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary"
              initial={{ width: "0%" }}
              animate={{ width: chats.length > 0 && contacts.length > 0 ? "100%" : chats.length > 0 || contacts.length > 0 ? "60%" : "20%" }}
              transition={{ duration: 1, ease: "circOut" }}
            />
          </div>

          <div className="flex items-center justify-center gap-3 text-sm text-muted-foreground/80 font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            <span>משיכת נתונים מהענן...</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

const StatItem = ({ icon, label, value, color, isLoaded = true }: { icon: React.ReactNode, label: string, value: string, color: string, isLoaded?: boolean }) => {
  return (
    <div className="p-5 rounded-3xl bg-muted/30 border border-border/50 flex flex-col items-center gap-3 hover:bg-muted/40 transition-colors group">
      <div className={`p-3 rounded-2xl bg-${color}-500/10 border border-${color}-500/20 group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <div className="space-y-1">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{label}</span>
        <AnimatePresence mode="wait">
          <motion.div
            key={value}
            initial={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            className={`text-lg font-bold tabular-nums ${isLoaded ? 'text-foreground' : 'text-muted-foreground animate-pulse'}`}
          >
            {value}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
