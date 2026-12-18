import * as React from "react";

interface UseBoardShortcutsOptions {
  disabled?: boolean;
  onCreateTask: () => void;
  onFocusSearch: () => void;
  onEscape?: () => void;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  return (
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select" ||
    target.isContentEditable
  );
}

export function useBoardShortcuts({
  disabled = false,
  onCreateTask,
  onFocusSearch,
  onEscape,
}: UseBoardShortcutsOptions) {
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Игнорируем системные сочетания вроде Ctrl+C / Cmd+C / Alt+C
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (event.key === "Escape") {
        if (
          event.target instanceof HTMLElement &&
          isEditableElement(event.target)
        ) {
          event.target.blur();
        }
        if (!disabled) {
          onEscape?.();
        }
        return;
      }

      // Не перехватываем клавиши, если открыта модалка или курсор в текстовом поле
      if (disabled || isEditableElement(event.target)) {
        return;
      }

      // Клавиша C (работает и в EN, и в RU раскладке через event.code)
      if (event.code === "KeyC" && !event.shiftKey) {
        event.preventDefault();
        onCreateTask();
        return;
      }

      // Клавиша / для фокуса на поиск
      if (event.key === "/" || (event.code === "Slash" && !event.shiftKey)) {
        event.preventDefault();
        onFocusSearch();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [disabled, onCreateTask, onFocusSearch, onEscape]);
}
