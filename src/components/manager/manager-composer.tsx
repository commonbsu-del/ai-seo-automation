"use client";

import * as React from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ManagerComposerProps {
  clientName: string;
  onSendMessage: (text: string) => void;
  isLoading?: boolean;
  isLarge?: boolean;
  placeholder?: string;
  className?: string;
}

export const ManagerComposer: React.FC<ManagerComposerProps> = ({
  clientName,
  onSendMessage,
  isLoading = false,
  isLarge = false,
  placeholder,
  className,
}) => {
  const [text, setText] = React.useState("");
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Auto-grow textarea
  React.useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        isLarge ? 180 : 140
      )}px`;
    }
  }, [text, isLarge]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!text.trim() || isLoading) return;

    onSendMessage(text.trim());
    setText("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const dynamicPlaceholder =
    placeholder || `Ask anything about ${clientName}'s SEO...`;

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "w-full relative rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-xs transition-all",
        "focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:shadow-sm",
        isLarge ? "p-4" : "p-3",
        className
      )}
    >
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={dynamicPlaceholder}
        rows={isLarge ? 2 : 1}
        disabled={isLoading}
        aria-label={dynamicPlaceholder}
        className={cn(
          "w-full resize-none bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500 leading-relaxed",
          isLarge ? "text-sm min-h-[52px]" : "text-xs min-h-[38px]"
        )}
      />

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
          <span>{clientName} context</span>
        </div>

        <button
          type="submit"
          disabled={!text.trim() || isLoading}
          aria-label="Send query"
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-lg transition-all",
            text.trim() && !isLoading
              ? "bg-blue-600 text-white hover:bg-blue-700 shadow-xs cursor-pointer active:scale-95"
              : "bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600 cursor-not-allowed"
          )}
        >
          <ArrowUp className="h-3.5 w-3.5 stroke-[2.5]" />
        </button>
      </div>
    </form>
  );
};
