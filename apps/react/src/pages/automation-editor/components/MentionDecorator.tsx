import { useWaStore } from '@/store/WaStore';
import { cn } from '@/lib/Utils';
import { AtSign } from 'lucide-react';

interface MentionDecoratorProps {
  text: string;
  className?: string;
}

export const MentionDecorator = ({ text, className }: MentionDecoratorProps) => {
  const { contacts } = useWaStore();

  if (!text) return null;
  const mentionRegex = /@\{([^}]+)\}/g;
  
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = mentionRegex.exec(text)) !== null) {
    const start = match.index;
    const fullMatch = match[0];
    const id = match[1];

    // Push preceding text
    if (start > lastIndex) {
      parts.push(text.substring(lastIndex, start));
    }

    // Determine label for the badge
    let label = id;
    let isSender = id === 'sender';
    
    if (isSender) {
      label = 'שולח ההודעה';
    } else {
      const contact = contacts.find(c => c.id === id);
      label = contact?.name || contact?.pushname || id.split('@')[0];
    }

    // Push the badge
    parts.push(
      <span
        key={start}
        className={cn(
          "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-primary/10 text-primary border border-primary/20 font-bold align-middle mx-0.5 whitespace-nowrap",
          isSender ? "bg-orange-500/10 text-orange-600 border-orange-500/20" : ""
        )}
      >
        <AtSign className="size-3 shrink-0" />
        <span className="text-[11px] leading-none">{label}</span>
      </span>
    );

    lastIndex = start + fullMatch.length;
  }

  // Push remaining text
  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return (
    <div className={cn("whitespace-pre-wrap wrap-break-word leading-relaxed", className)}>
      {parts.length > 0 ? parts : text}
    </div>
  );
};
