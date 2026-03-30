import { useEffect, useRef } from 'react';
import { toast } from 'sonner';

interface UseKeyboardShortcutsProps {
  onSave: () => Promise<any> | void;
  isSaving: boolean;
  onToggleDebug: () => void;
  onDeleteSelected: () => void;
  onDeselect: () => void;
  onClearLogs: () => void;
}

export const useKeyboardShortcuts = (props: UseKeyboardShortcutsProps) => {
  // Use a ref to always have the latest props without re-triggering the effect
  const propsRef = useRef(props);
  propsRef.current = props;

  useEffect(() => {
    const handleKeyDown = async (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || 
                      target.tagName === 'TEXTAREA' || 
                      target.isContentEditable;

      const { 
        onSave, 
        isSaving, 
        onToggleDebug, 
        onDeleteSelected, 
        onDeselect, 
        onClearLogs 
      } = propsRef.current;

      const isMod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();

      // Don't trigger any shortcuts if typing in an input,
      // EXCEPT for Save (Ctrl+S) which is usually desired everywhere
      if (isInput && !(isMod && key === 's')) {
        return;
      }

      if (isMod && key === 's') {
        event.preventDefault();
        event.stopPropagation();
        if (isSaving) return;
        
        toast.promise(Promise.resolve(onSave()), {
          loading: 'שומר שינויים...',
          success: 'האוטומציה נשמרה בהצלחה',
          error: 'שגיאה בשמירת האוטומציה',
        });
        return;
      }

      if (isMod && key === 'd') {
        event.preventDefault();
        event.stopPropagation();
        onToggleDebug();
        return;
      }

      if (key === 'delete' || key === 'backspace') {
        const target = event.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        onDeleteSelected();
        return;
      }

      if (key === 'escape') {
        event.preventDefault();
        event.stopPropagation();
        onDeselect();
        return;
      }

      if (isMod && event.altKey && key === 'l') {
        event.preventDefault();
        event.stopPropagation();
        onClearLogs();
        toast.info('הלוגים נוקו');
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown, true); // Use capture phase to intercept earlier
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, []);
};
