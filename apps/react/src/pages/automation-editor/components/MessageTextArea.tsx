import * as React from 'react';
import { useWaStore } from '@/store/WaStore';
import { cn } from '@/lib/Utils';
import { AtSign, User, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MessageTextAreaProps {
  value: string;
  onChange: (value: string) => void;
  targetId?: string;
  placeholder?: string;
}

function extractRawTextFromNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent?.replace(/\u00A0/g, ' ') || '';
  }
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as HTMLElement;
    if (el.tagName === 'BR') return '\n';
    if (el.dataset.mentionId) {
      return `@{${el.dataset.mentionId}}`;
    }
    
    let text = '';
    el.childNodes.forEach(child => {
      text += extractRawTextFromNode(child);
    });

    if (el.tagName === 'DIV' || el.tagName === 'P') {
      // Add newline before block elements, unless it's the first child
      if (el.previousSibling) {
         return '\n' + text;
      }
    }
    return text;
  }
  return '';
}

export const MessageTextArea = ({ value, onChange, targetId, placeholder = "הקלד הודעה כאן..." }: MessageTextAreaProps) => {
  const { chats, contacts } = useWaStore();
  const [showPicker, setShowPicker] = React.useState(false);
  const [filter, setFilter] = React.useState('');
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const editorRef = React.useRef<HTMLDivElement>(null);
  const [savedRange, setSavedRange] = React.useState<Range | null>(null);

  // Convert raw value to nice HTML
  const rawToHtml = React.useCallback((raw: string) => {
    let text = raw || '';
    // Escape HTML tags to prevent XSS and messed up rendering
    text = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
    
    const mentionRegex = /@\{([^}]+)\}/g;
    return text.replace(mentionRegex, (_, id) => {
      let label = id;
      let isSender = id === 'sender';
      if (isSender) {
        label = 'שולח ההודעה';
      } else {
        const contact = contacts.find(c => c.id === id);
        label = contact?.name || contact?.pushname || id.split('@')[0];
      }
      
      const themeClass = isSender 
        ? "bg-orange-500/10 text-orange-600 border-orange-500/20" 
        : "bg-primary/10 text-primary border-primary/20";
        
      return `<span data-mention-id="${id}" contenteditable="false" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md font-bold align-middle mx-1 whitespace-nowrap border ${themeClass} select-all cursor-default"><span class="text-[11px] leading-none select-none">@${label}</span></span>`;
    });
  }, [contacts]);

  // Initial render effect
  React.useEffect(() => {
    if (editorRef.current && !editorRef.current.innerHTML && value) {
      editorRef.current.innerHTML = rawToHtml(value);
    }
  }, []);

  // Sync value if changed from outside
  const lastValueRef = React.useRef(value);
  React.useEffect(() => {
    if (value !== lastValueRef.current && editorRef.current) {
      const parsedHTML = rawToHtml(value);
      // Only replace if content actually changed to avoid cursor jumps
      const currentRaw = extractRawTextFromNode(editorRef.current);
      if (currentRaw !== value) {
         editorRef.current.innerHTML = parsedHTML;
      }
    }
    lastValueRef.current = value;
  }, [value, rawToHtml]);

  const availableMentions = React.useMemo(() => {
    const options = [
      { id: '{sender}', name: 'שולח ההודעה', isSpecial: true }
    ];

    if (!targetId) return options;

    if (targetId === 'all_groups' || targetId === 'all') {
      contacts.forEach(c => {
        options.push({ id: c.id, name: c.name || c.pushname || c.id.split('@')[0], isSpecial: false });
      });
    } else if (targetId.endsWith('@g.us')) {
      const chat = chats.find(c => c.id === targetId);
      if (chat && chat.groupMetadata) {
        chat.groupMetadata.participants.forEach(p => {
          const contact = contacts.find(c => c.id === p.id._serialized);
          const name = contact?.name || contact?.pushname || p.id.user;
          options.push({ id: p.id._serialized, name, isSpecial: false });
        });
      }
    } else {
      const contact = contacts.find(c => c.id === targetId);
      if (contact) {
        options.push({ id: contact.id, name: contact.name || contact.pushname || contact.id.split('@')[0], isSpecial: false });
      }
    }

    return options.filter(opt => 
      opt.name.toLowerCase().includes(filter.toLowerCase()) || 
      opt.id.toLowerCase().includes(filter.toLowerCase())
    );
  }, [targetId, chats, contacts, filter]);

  const handleInput = () => {
    if (!editorRef.current) return;
    const newRaw = extractRawTextFromNode(editorRef.current);
    lastValueRef.current = newRaw;
    onChange(newRaw);

    // Check for @ typed
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      setSavedRange(range); 
      
      if (range.startContainer.nodeType === Node.TEXT_NODE) {
        const text = range.startContainer.textContent || '';
        const offset = range.startOffset;
        const lastAt = text.lastIndexOf('@', offset - 1);
        
        if (lastAt !== -1) {
          const textAfterAt = text.substring(lastAt + 1, offset);
          if (!textAfterAt.includes(' ') && !textAfterAt.includes('\n')) {
            setShowPicker(true);
            setFilter(textAfterAt);
            setSelectedIndex(0);
            return;
          }
        }
      }
    }
    setShowPicker(false);
  };

  const handleSelection = (option: typeof availableMentions[0]) => {
    setShowPicker(false);
    if (!editorRef.current || !savedRange) return;

    const textNode = savedRange.startContainer;
    if (textNode.nodeType === Node.TEXT_NODE) {
      const text = textNode.textContent || '';
      const offset = savedRange.startOffset;
      const lastAt = text.lastIndexOf('@', offset - 1);
      
      if (lastAt !== -1) {
        textNode.textContent = text.substring(0, lastAt) + text.substring(offset);
        
        const newRange = document.createRange();
        newRange.setStart(textNode, lastAt);
        newRange.collapse(true);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(newRange);
      }
    }

    const id = option.id.replace(/{|}/g, '');
    const isSender = id === 'sender';
    const themeClass = isSender 
        ? "bg-orange-500/10 text-orange-600 border-orange-500/20" 
        : "bg-primary/10 text-primary border-primary/20";
        
    const htmlToInsert = `<span data-mention-id="${id}" contenteditable="false" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md font-bold align-middle mx-1 whitespace-nowrap border ${themeClass} select-all cursor-default"><span class="text-[11px] leading-none select-none">@${option.name}</span></span>&nbsp;`;

    document.execCommand('insertHTML', false, htmlToInsert);
    handleInput();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (showPicker) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % availableMentions.length);
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + availableMentions.length) % availableMentions.length);
        return;
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        if (availableMentions[selectedIndex]) {
          handleSelection(availableMentions[selectedIndex]);
        }
        return;
      } else if (e.key === 'Escape') {
        setShowPicker(false);
        return;
      }
    }
    e.stopPropagation();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  };

  return (
    <div className="relative w-full group">
      <div
        ref={editorRef}
        contentEditable
        className={cn(
          "w-full bg-muted/50 border border-muted-foreground/10 rounded-2xl p-4 text-sm font-medium leading-relaxed",
          "focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-[120px] resize-none transition-all",
          "empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/60 whitespace-pre-wrap wrap-break-word focus:border-border"
        )}
        data-placeholder={placeholder}
        onInput={handleInput}
        onKeyDown={onKeyDown}
        onPaste={handlePaste}
        onBlur={() => setTimeout(() => setShowPicker(false), 200)}
        dir="rtl"
      />

      <AnimatePresence>
        {showPicker && availableMentions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full left-0 right-0 mb-2 bg-background border border-muted-foreground/10 rounded-2xl shadow-2xl overflow-hidden z-100 max-h-48 overflow-y-auto"
          >
            <div className="p-2 border-b bg-muted/20 flex items-center gap-2">
              <AtSign className="size-3 text-muted-foreground" />
              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">תיוג איש קשר</span>
            </div>
            <div className="p-1">
              {availableMentions.map((opt, idx) => (
                <button
                  key={opt.id}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-right transition-colors",
                    idx === selectedIndex ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                  )}
                  onClick={() => handleSelection(opt)}
                >
                  <div className={cn(
                    "size-8 rounded-lg flex items-center justify-center shrink-0",
                    idx === selectedIndex ? "bg-white/20" : "bg-primary/10 text-primary"
                  )}>
                    {opt.isSpecial ? <MessageSquare className="size-4" /> : <User className="size-4" />}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-xs font-bold truncate">{opt.name}</p>
                    <p className={cn(
                      "text-[9px] truncate",
                      idx === selectedIndex ? "text-white/60" : "text-muted-foreground"
                    )}>
                      {opt.id === '{sender}' ? 'תיוג חוזר של שולח ההודעה' : opt.id}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
