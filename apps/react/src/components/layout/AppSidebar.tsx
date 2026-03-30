import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Home01Icon,
  Calendar01Icon,
  Layout01Icon,
  Logout01Icon,
  Message01Icon,
} from "@hugeicons/core-free-icons"


import { Link, useLocation } from "react-router-dom"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ModeToggle } from "@/components/layout/ModeToggle"
import { useWaStore } from "@/store/WaStore"
import { useApiStore } from "@/store/ApiStore"
import { io } from "socket.io-client"
import { AlertCircle } from "lucide-react"

const items = [
  {
    title: "בית",
    url: "/",
    icon: Home01Icon,
  },
  {
    title: "אוטומציות",
    url: "/automations",
    icon: Layout01Icon,
  },
  {
    title: "הודעות מתוזמנות",
    url: "/schedules",
    icon: Calendar01Icon,
  },
]


export function AppSidebar() {
  const location = useLocation()
  const { name, phoneNumber, imgThumbnail, reset } = useWaStore()
  const { isApiOffline } = useApiStore()

  const handleDisconnect = () => {
    const socket = io({ transports: ['websocket'] });
    socket.emit('disconnect_wa');
    reset();
    setTimeout(() => socket.disconnect(), 1000);
  }

  return (
    <Sidebar collapsible="icon" side="right">
      <SidebarHeader className="border-b h-16 flex items-center px-4 bg-secondary-bg/20">
        <Link to="/" className="flex items-center gap-3 w-full group transition-all duration-300 overflow-hidden">
          <div className="relative flex aspect-square size-11 shrink-0 items-center justify-center transition-transform duration-500">
            {/* Orbital Ring */}
            <div className="absolute inset-0 rounded-xl border-2 border-dashed border-primary/30 animate-spin-slow group-hover:border-primary/60 transition-colors" />

            {/* Breathing Glow */}
            <div className="absolute inset-1 rounded-lg bg-primary/20" />

            {/* Main Icon Container */}
            <div className="relative flex size-9 items-center justify-center rounded-lg bg-linear-to-br from-primary to-primary-hover text-white">
              <HugeiconsIcon icon={Message01Icon} className="size-5 group-hover:rotate-12 transition-transform duration-300" />
              <div className="absolute -top-1 -left-1 size-3 animate-pulse rounded-full bg-green-500 border-2 border-panel shadow-sm group-data-[collapsible=icon]:hidden" />
            </div>
          </div>

          <div className="flex flex-col group-data-[collapsible=icon]:hidden whitespace-nowrap">
            <span className="font-black text-xl tracking-tighter text-text-primary leading-none">
              וואצאפ חכם
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest text-primary opacity-70">
              WHATSAPP SCHEDULER
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {isApiOffline && (
          <div className="mx-4 mt-4 p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-destructive/5 animate-pulse" dir="rtl">
            <AlertCircle className="size-5 shrink-0" />
            <span className="text-xs font-bold leading-tight">אין תקשורת עם השרת!</span>
          </div>
        )}

        <SidebarGroup>
          <SidebarGroupLabel>ראשי</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url}>
                    <Link to={item.url}>
                      <HugeiconsIcon icon={item.icon} className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/profile">
                <Avatar className="h-8 w-8 shrink-0 rounded-lg">
                  <AvatarImage src={imgThumbnail || "/avatars/01.png"} alt="@scheduler" />
                  <AvatarFallback className="rounded-lg">מש</AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-right leading-tight">
                  <span className="truncate font-medium">{name || 'תזמון שלי'}</span>
                  <span className="truncate text-xs text-text-secondary block w-full text-right" dir="ltr">{phoneNumber ? `+${phoneNumber}` : 'לא מחובר'}</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <div className="px-2">
              <ModeToggle />
            </div>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton className="text-destructive hover:bg-destructive/10 hover:text-destructive" asChild>
              <button className="flex w-full items-center" onClick={handleDisconnect}>
                <HugeiconsIcon icon={Logout01Icon} className="size-4 shrink-0" />
                <span className="truncate pr-2">התנתק</span>
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
