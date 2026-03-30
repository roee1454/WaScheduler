import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger
} from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/AppSidebar"
import { Separator } from "@/components/ui/separator"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

export const Layout = () => {
  const location = useLocation();
  const pathname = location.pathname;

  // Simple breadcrumb logic
  const isHome = pathname === "/";

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full font-assistant" dir="rtl">
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center justify-between border-b px-8 bg-panel/95 backdrop-blur supports-backdrop-filter:bg-panel/60 transition-[width,height] ease-linear sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="-ml-1" />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <div className="flex items-center gap-2">
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink asChild>
                        <Link to="/" className="font-medium">בית</Link>
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    {!isHome && (
                      <>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                          <BreadcrumbPage className="font-bold text-foreground">
                            {pathname.substring(1) === 'schedules' ? 'תזמונים' :
                              pathname.substring(1) === 'automations' ? 'אוטומציות' :
                                pathname.substring(1) === 'settings' ? 'הגדרות' :
                                  pathname.substring(1) === 'profile' ? 'פרופיל משתמש' :
                                    pathname.substring(1).charAt(0).toUpperCase() + pathname.substring(2)}
                          </BreadcrumbPage>
                        </BreadcrumbItem>
                      </>
                    )}
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </div>
            <div className="flex items-center gap-4">
            </div>
          </header>
          <main className="flex-1 p-8 overflow-y-auto">
            <div className="max-w-7xl mx-auto space-y-8">
              <div className="flex flex-col gap-1 text-start">
                <h1 className="text-3xl font-extrabold tracking-tight text-text-primary">
                  {isHome ? 'לוח הבקרה שלך' :
                    pathname.substring(1) === 'schedules' ? 'ניהול תזמונים' :
                      pathname.substring(1) === 'automations' ? 'אוטומציות חכמות' :
                        pathname.substring(1) === 'settings' ? 'הגדרות מערכת' :
                          pathname.substring(1) === 'profile' ? 'פרופיל משתמש' :
                            'דף'}
                </h1>
                <p className="text-text-secondary">
                  {isHome ? 'נהל את כל הפעילויות והמשימות שלך במקום אחד' :
                    pathname.substring(1) === 'profile' ? 'פרטי המשתמש המחובר ל- WhatsApp' :
                      'נהל והגדר את הפרמטרים של המערכת שלך'}
                </p>
              </div>
              <Separator className="bg-border-color" />
              <div className="w-full">
                <Outlet />
              </div>
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};
