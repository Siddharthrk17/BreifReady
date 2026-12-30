"use client";

import { AlertCircle, Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface CopyButtonProps {
  getText: () => string;
  label: string;
  className?: string;
}

let lastAnnouncement = "";

function legacyCopy(text: string): boolean {
  const previousFocus =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export function CopyButton({ getText, label, className = "" }: CopyButtonProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const [announcement, setAnnouncement] = useState("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    const text = getText();
    if (!text) return;

    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      } else {
        ok = legacyCopy(text);
      }
    } catch {
      try {
        ok = legacyCopy(text);
      } catch {
        ok = false;
      }
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    let msg = ok ? "Copied" : "Copy failed";
    if (msg === lastAnnouncement) {
      msg += "\u00A0";
    }
    lastAnnouncement = msg;

    setState(ok ? "copied" : "failed");
    setAnnouncement("");
    requestAnimationFrame(() => {
      setAnnouncement(msg);
    });

    timerRef.current = setTimeout(() => {
      setState("idle");
      setAnnouncement("");
    }, 2200);
  }

  return (
    <span className="relative inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        data-copied={state === "copied" ? "" : undefined}
        data-failed={state === "failed" ? "" : undefined}
        className={`copy-button btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${className}`}
      >
        {state === "copied" ? (
          <Check aria-hidden="true" className="size-4 text-[var(--confirmed-border)]" />
        ) : state === "failed" ? (
          <AlertCircle aria-hidden="true" className="size-4 text-[var(--danger-border)]" />
        ) : (
          <Copy aria-hidden="true" className="size-4" />
        )}
        <span>{state === "copied" ? "Copied" : state === "failed" ? "Failed" : label}</span>
      </button>
      <span
        role="status"
        className="copy-tip visually-hidden"
        aria-live="polite"
      >
        {announcement}
      </span>
    </span>
  );
}
