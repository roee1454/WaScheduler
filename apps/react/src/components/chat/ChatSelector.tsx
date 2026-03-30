import * as React from "react"
import { useWaStore } from "@/store/WaStore"
import type { WaChat, WaContact } from "@scheduler/types"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Check, ChevronsUpDown, Users, User, Search } from "lucide-react"
import { cn } from "@/lib/Utils"
import { ScrollArea } from "@/components/ui/scroll-area"

interface ChatSelectorProps {
  value: string
  onChange: (value: string) => void
  isMulti?: boolean
}

export function ChatSelector({ value, onChange, isMulti }: ChatSelectorProps) {
  const [open, setOpen] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState<"groups" | "contacts" | string>("groups")
  const [search, setSearch] = React.useState("")
  const [limit, setLimit] = React.useState(50)
  const { chats, contacts } = useWaStore()

  const selectedIds = React.useMemo(() => 
    value ? value.split(',').map(id => id.trim()).filter(Boolean) : [],
    [value]
  )

  const allGroups = React.useMemo(() => {
    const uniqueGroups = new Map<string, WaChat>()
    chats.filter((chat: WaChat) => chat.isGroup).forEach((chat: WaChat) => {
      if (!uniqueGroups.has(chat.id)) {
        uniqueGroups.set(chat.id, chat)
      }
    })
    return Array.from(uniqueGroups.values())
  }, [chats])

  const allContacts = React.useMemo(() => {
    const uniqueContacts = new Map<string, WaContact>()
    contacts.filter((c: WaContact) => !c.id.includes("g.us")).forEach((c: WaContact) => {
      if (!uniqueContacts.has(c.id)) {
        uniqueContacts.set(c.id, c)
      }
    })
    return Array.from(uniqueContacts.values())
  }, [contacts])

  const filteredGroups = React.useMemo(() => {
    if (!search) return allGroups
    const s = search.toLowerCase()
    return allGroups.filter((g: WaChat) =>
      (g.name?.toLowerCase().includes(s)) ||
      (g.formattedTitle?.toLowerCase().includes(s)) ||
      (g.id.toLowerCase().includes(s))
    )
  }, [allGroups, search])

  const filteredContacts = React.useMemo(() => {
    if (!search) return allContacts
    const s = search.toLowerCase()
    return allContacts.filter((c: WaContact) =>
      (c.name?.toLowerCase().includes(s)) ||
      (c.pushname?.toLowerCase().includes(s)) ||
      (c.formattedName?.toLowerCase().includes(s)) ||
      (c.id.toLowerCase().includes(s))
    )
  }, [allContacts, search])

  const groups = React.useMemo(() => filteredGroups.slice(0, limit), [filteredGroups, limit])
  const individualContacts = React.useMemo(() => filteredContacts.slice(0, limit), [filteredContacts, limit])

  const selectedItems = React.useMemo(() =>
    [...allGroups, ...allContacts].filter(item => selectedIds.includes(item.id)),
    [allGroups, allContacts, selectedIds]
  )

  const toggleValue = (id: string) => {
    if (isMulti) {
      const newIds = selectedIds.includes(id)
        ? selectedIds.filter(i => i !== id)
        : [...selectedIds, id]
      onChange(newIds.join(','))
    } else {
      onChange(id)
      setOpen(false)
    }
  }

  React.useEffect(() => {
    setLimit(50)
  }, [activeTab, search])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between h-12 px-4 border-muted-foreground/20 hover:border-primary/50 transition-all hover:bg-muted/50 rounded-xl group"
        >
          {selectedItems.length > 0 ? (
            <span className="truncate flex-1 text-right font-bold">
              {isMulti 
                ? selectedItems.length === 1 
                  ? (('name' in selectedItems[0] && selectedItems[0].name) || selectedItems[0].id)
                  : `נבחרו ${selectedItems.length}`
                : (('name' in selectedItems[0] && selectedItems[0].name) ||
                  ('pushname' in selectedItems[0] && selectedItems[0].pushname) ||
                  ('formattedTitle' in selectedItems[0] && selectedItems[0].formattedTitle) ||
                  ('formattedName' in selectedItems[0] && selectedItems[0].formattedName) ||
                  selectedItems[0].id)
              }
            </span>
          ) : (
            <span className="text-muted-foreground flex-1 text-right font-medium">
              בחר קבוצה או איש קשר...
            </span>
          )}
          <div className="flex items-center gap-2 mr-2">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0 rounded-2xl border-muted-foreground/20 shadow-2xl" dir="rtl">
        <Tabs defaultValue="contacts" value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="w-full">
          <div className="p-3 border-b border-muted-foreground/10 bg-muted/20">
            <TabsList className="grid w-full grid-cols-2 bg-muted/50 p-1 h-11 rounded-xl">
              <TabsTrigger
                value="contacts"
                className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
              >
                אנשי קשר
              </TabsTrigger>
              <TabsTrigger
                value="groups"
                className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm transition-all"
              >
                קבוצות
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="p-3">
            <div className="relative mb-2">
              <Search className="absolute left-auto right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="חיפוש..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pr-10 h-12 bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary/50 rounded-lg text-right"
              />
            </div>

            <TabsContent value="groups" className="mt-0 border-none focus-visible:ring-0">
              <ScrollArea className="h-[300px] px-1" dir="rtl">
                <div className="p-1 space-y-1">
                  {groups.length === 0 && (
                    <div className="py-10 text-center text-sm text-muted-foreground font-medium">
                      לא נמצאו קבוצות.
                    </div>
                  )}
                  {groups.map((group: WaChat) => (
                    <div
                      key={group.id}
                      onClick={() => toggleValue(group.id)}
                      className={cn(
                        "flex items-center gap-3 cursor-pointer py-3 rounded-lg px-2 group text-right transition-colors hover:bg-muted/60",
                        selectedIds.includes(group.id) && "bg-muted"
                      )}
                    >
                      <div className="size-10 rounded-full bg-muted/30 overflow-hidden flex items-center justify-center shrink-0 border border-muted-foreground/5 group-hover:border-primary/20 transition-colors order-first">
                        {group.pic || group.contact?.profilePicThumbObj?.img ? (
                          <img
                            src={group.pic || group.contact?.profilePicThumbObj?.img || ""}
                            alt={group.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Users className="size-5 text-muted-foreground/50" />
                        )}
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="font-bold text-sm tracking-tight truncate">{group.name || group.formattedTitle || "קבוצה ללא שם"}</span>
                      </div>
                      <Check
                        className={cn(
                          "-mr-4 h-4 w-4 text-primary shrink-0 transition-opacity",
                          selectedIds.includes(group.id) ? "opacity-100" : "opacity-0"
                        )}
                      />
                    </div>
                  ))}
                  {filteredGroups.length > limit && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-2 text-xs text-muted-foreground hover:text-primary transition-colors h-10 rounded-lg"
                      onClick={() => setLimit(prev => prev + 50)}
                    >
                      טען עוד קבוצות...
                    </Button>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="contacts" className="mt-0 border-none focus-visible:ring-0">
              <ScrollArea className="w-full h-[300px] px-1 overflow-y-auto" dir="rtl">
                <div className="p-1 space-y-1">
                  {individualContacts.length === 0 && (
                    <div className="py-10 text-center text-sm text-muted-foreground font-medium">
                      לא נמצאו אנשי קשר.
                    </div>
                  )}
                  {individualContacts.map((contact: WaContact) => (
                    <div
                      key={contact.id}
                      onClick={() => toggleValue(contact.id)}
                      className={cn(
                        "flex items-center gap-3 cursor-pointer py-3 rounded-lg px-2 group text-right transition-colors hover:bg-muted/60",
                        selectedIds.includes(contact.id) && "bg-muted"
                      )}
                    >
                      <div className="size-10 rounded-full bg-muted/30 overflow-hidden flex items-center justify-center shrink-0 border border-muted-foreground/5 group-hover:border-primary/20 transition-colors order-first">
                        {contact.profilePicThumbObj?.img ? (
                          <img
                            src={contact.profilePicThumbObj.img}
                            alt={contact.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="size-5 text-muted-foreground/50" />
                        )}
                      </div>
                      <div className="flex flex-col flex-1 min-w-0">
                        <span className="font-bold text-sm tracking-tight text-text-primary truncate">
                          {contact.name || contact.pushname || contact.formattedName || "ללא שם"}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono truncate">{contact.id}</span>
                      </div>
                      <Check
                        className={cn(
                          "ml-1 mr-0 h-4 w-4 text-primary shrink-0 transition-opacity",
                          selectedIds.includes(contact.id) ? "opacity-100" : "opacity-0"
                        )}
                      />
                    </div>
                  ))}
                  {filteredContacts.length > limit && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-2 text-xs text-muted-foreground hover:text-primary transition-colors h-10 rounded-lg"
                      onClick={() => setLimit(prev => prev + 50)}
                    >
                      טען עוד אנשי קשר...
                    </Button>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>
      </PopoverContent>
    </Popover>
  )
}
