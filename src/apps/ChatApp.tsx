"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ChatMessage } from "@/types/os";
import { portfolioConfig } from "@/config/portfolio";
import { Send, MessageCircle, X } from "lucide-react";

// ---------------------------------------------------------------------------
// Auto-replies, shown only after the server confirms delivery
// ---------------------------------------------------------------------------
const REPLY_WITH_EMAIL = "Thanks, your message was delivered! Abhas will reply to your email.";
const REPLY_WITHOUT_EMAIL = "Thanks, your message was delivered! You didn't leave an email, so include a way to reach you if you'd like a reply.";
const MIN_MESSAGE = 10;

const INITIAL_BOT_MESSAGE: ChatMessage = {
  id: "init-0",
  content: `Hey there! 👋 Send a message here and it goes straight to ${portfolioConfig.name}'s inbox.`,
  sender: "bot",
  timestamp: new Date(),
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function generateId() {
  return Math.random().toString(36).substring(2, 10);
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// Client-side cooldown: seconds between sends
const CLIENT_COOLDOWN_SEC = 30;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function ChatApp() {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_BOT_MESSAGE]);
  const [inputText, setInputText] = useState("");
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [nameConfirmed, setNameConfirmed] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [cooldown, setCooldown] = useState(0); // seconds remaining
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollRef     = useRef<HTMLDivElement>(null);
  const inputRef      = useRef<HTMLTextAreaElement>(null);
  const honeypotRef   = useRef<HTMLInputElement>(null);
  const typingTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cooldownTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isBotTyping]);

  // Countdown timer
  const startCooldown = useCallback(() => {
    setCooldown(CLIENT_COOLDOWN_SEC);
    if (cooldownTimer.current) clearInterval(cooldownTimer.current);
    cooldownTimer.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(cooldownTimer.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    return () => {
      if (cooldownTimer.current) clearInterval(cooldownTimer.current);
      if (typingTimer.current) clearTimeout(typingTimer.current);
    };
  }, []);

  // ---- Name confirmation step ----
  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = senderName.trim();
    if (clean.length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    const email = senderEmail.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email, or leave it blank.");
      return;
    }
    setNameConfirmed(true);
    setError(null);
    // Greet the user
    const greet: ChatMessage = {
      id: generateId(),
      content: `Nice to meet you, ${clean}! 😊 What would you like to say to Abhas?`,
      sender: "bot",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, greet]);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const trimmedLength = inputText.trim().length;
  const canSend = trimmedLength >= MIN_MESSAGE && cooldown === 0 && nameConfirmed && !isSending;

  // ---- Send message ----
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    const text = inputText.trim();

    setError(null);

    // Optimistically add the visitor message
    const visitorMsg: ChatMessage = {
      id: generateId(),
      content: text,
      sender: "visitor",
      senderName: senderName.trim(),
      timestamp: new Date(),
      status: "sending",
    };
    setMessages((prev) => [...prev, visitorMsg]);
    setInputText("");
    setIsSending(true);
    if (inputRef.current) inputRef.current.style.height = "auto";

    // Nothing was delivered: flag the bubble and give the text back for another try
    const fail = (reason: string) => {
      setMessages((prev) => prev.map((m) => (m.id === visitorMsg.id ? { ...m, status: "error" } : m)));
      setInputText((current) => current || text);
      setError(reason);
    };

    // Submit to API
    try {
      const res = await fetch("/api/send-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: senderName.trim(),
          message: text,
          email: senderEmail.trim(),
          honeypot: honeypotRef.current?.value ?? "",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        fail(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      // Mark as sent
      setMessages((prev) =>
        prev.map((m) => (m.id === visitorMsg.id ? { ...m, status: "sent" } : m))
      );

      // Trigger bot "typing" indicator, then auto-reply
      startCooldown();
      const typingDelay = 800 + Math.random() * 1200;
      setIsBotTyping(true);
      typingTimer.current = setTimeout(() => {
        setIsBotTyping(false);
        const botMsg: ChatMessage = {
          id: generateId(),
          content: senderEmail.trim() ? REPLY_WITH_EMAIL : REPLY_WITHOUT_EMAIL,
          sender: "bot",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, botMsg]);
      }, typingDelay);
    } catch {
      fail("Network error — please check your connection and try again.");
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a0f] text-white overflow-hidden">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <header
        style={{
          background: "linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.1) 100%)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          backdropFilter: "blur(12px)",
        }}
        className="flex items-center gap-3 px-5 py-4 flex-shrink-0"
      >
        <div className="relative">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
          >
            {portfolioConfig.name.charAt(0)}
          </div>
        </div>
        <div className="flex-1">
          <p className="font-semibold text-sm leading-tight">{portfolioConfig.name}</p>
          <p className="text-xs flex items-center gap-1" style={{ color: "rgba(255,255,255,0.55)" }}>
            AbhasOS Messenger
          </p>
        </div>
        <div className="flex items-center gap-2">
          <MessageCircle size={18} style={{ color: "rgba(255,255,255,0.3)" }} />
        </div>
      </header>

      {/* ── Message area ───────────────────────────────────────────── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3 custom-scrollbar"
        style={{ background: "linear-gradient(180deg, #0a0a0f 0%, #0d0d18 100%)" }}
      >
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {/* Bot typing indicator */}
        {isBotTyping && (
          <div className="flex items-end gap-2">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
            >
              {portfolioConfig.name.charAt(0)}
            </div>
            <div
              className="px-4 py-3 rounded-2xl rounded-bl-sm"
              style={{ background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)" }}
            >
              <TypingDots />
            </div>
          </div>
        )}
      </div>

      {/* ── Error banner ───────────────────────────────────────────── */}
      {error && (
        <div
          className="mx-4 mb-2 px-4 py-2.5 rounded-xl flex items-center justify-between gap-2 text-sm"
          style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)", color: "#fca5a5" }}
        >
          <span>{error}</span>
          <button aria-label="Dismiss error" onClick={() => setError(null)} className="flex-shrink-0 opacity-70 hover:opacity-100 transition-opacity">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── Input area ─────────────────────────────────────────────── */}
      <div
        className="flex-shrink-0 px-4 pb-4 pt-2"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        {!nameConfirmed ? (
          /* Name collection step */
          <form onSubmit={handleNameSubmit} className="space-y-2">
            <p className="text-xs text-center" style={{ color: "rgba(255,255,255,0.4)" }}>
              Introduce yourself to get started
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                autoFocus
                aria-label="Your name"
                type="text"
                placeholder="Your name…"
                maxLength={50}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="flex-1 min-w-40 px-4 py-2.5 rounded-xl text-sm outline-none transition-all"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "white",
                }}
                onFocus={(e) => (e.target.style.borderColor = "rgba(99,102,241,0.6)")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
              />
              <input
                type="email"
                aria-label="Your email (optional)"
                placeholder="Email for a reply (optional)"
                maxLength={254}
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                className="flex-1 min-w-48 px-4 py-2.5 rounded-xl text-sm outline-none transition-all bg-white/5 border border-white/10 focus:border-indigo-500/60 text-white"
              />
              <button
                type="submit"
                disabled={senderName.trim().length < 2}
                className="px-4 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-40"
                style={{
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  color: "white",
                }}
              >
                Start Chat
              </button>
            </div>
          </form>
        ) : (
          /* Message input */
          <form onSubmit={handleSend} className="space-y-2">
            {/* Honeypot — visually hidden, keeps bots out */}
            <input
              ref={honeypotRef}
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: "absolute", left: "-9999px", opacity: 0, pointerEvents: "none" }}
              defaultValue=""
            />

            <div className="flex gap-2 items-end">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  rows={1}
                  aria-label="Message"
                  maxLength={500}
                  placeholder={
                    cooldown > 0
                      ? `Wait ${cooldown}s before sending again…`
                      : "Type a message… (Enter to send, Shift+Enter for new line)"
                  }
                  value={inputText}
                  disabled={cooldown > 0}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    // Auto-resize textarea
                    e.target.style.height = "auto";
                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                  }}
                  onKeyDown={handleKeyDown}
                  className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all resize-none overflow-hidden"
                  style={{
                    background: cooldown > 0 ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "white",
                    minHeight: "42px",
                    maxHeight: "120px",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "rgba(99,102,241,0.6)")}
                  onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)")}
                />
              </div>
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send message"
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200 disabled:opacity-35"
                style={{
                  background: canSend
                    ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                    : "rgba(255,255,255,0.06)",
                  transform: canSend ? "scale(1)" : "scale(0.95)",
                }}
              >
                <Send size={16} style={{ color: canSend ? "white" : "rgba(255,255,255,0.3)" }} />
              </button>
            </div>

            {/* Char counter + cooldown */}
            <div className="flex justify-between items-center px-1">
              <span className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
                {trimmedLength > 0 && trimmedLength < MIN_MESSAGE
                  ? `${MIN_MESSAGE - trimmedLength} more chars needed`
                  : ""}
              </span>
              <span
                className="text-xs transition-colors"
                style={{
                  color:
                    inputText.length > 450
                      ? "#ef4444"
                      : inputText.length > 350
                      ? "#f59e0b"
                      : "rgba(255,255,255,0.25)",
                }}
              >
                {inputText.length > 0 ? `${inputText.length}/500` : ""}
              </span>
            </div>

            {/* Cooldown bar */}
            {cooldown > 0 && (
              <div className="flex items-center gap-2 px-1">
                <div
                  className="flex-1 h-0.5 rounded-full overflow-hidden"
                  style={{ background: "rgba(255,255,255,0.08)" }}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(cooldown / CLIENT_COOLDOWN_SEC) * 100}%`,
                      background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
                    }}
                  />
                </div>
                <span className="text-xs flex-shrink-0" style={{ color: "rgba(255,255,255,0.3)" }}>
                  {cooldown}s
                </span>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function MessageBubble({ message }: { message: ChatMessage }) {
  const isBot     = message.sender === "bot";
  const isError   = message.status === "error";
  const isSending = message.status === "sending";

  return (
    <div className={`flex items-end gap-2 ${isBot ? "justify-start" : "justify-end"}`}>
      {isBot && (
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mb-0.5"
          style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
        >
          {portfolioConfig.name.charAt(0)}
        </div>
      )}

      <div className={`max-w-[72%] flex flex-col ${isBot ? "items-start" : "items-end"}`}>
        {!isBot && message.senderName && (
          <span className="text-[10px] mb-1 px-1" style={{ color: "rgba(255,255,255,0.35)" }}>
            {message.senderName}
          </span>
        )}

        <div
          className="px-4 py-2.5 rounded-2xl text-sm leading-relaxed transition-all"
          style={
            isBot
              ? {
                  background: "rgba(99,102,241,0.12)",
                  border: "1px solid rgba(99,102,241,0.2)",
                  borderBottomLeftRadius: "4px",
                  color: "rgba(255,255,255,0.92)",
                }
              : isError
              ? {
                  background: "rgba(239,68,68,0.15)",
                  border: "1px solid rgba(239,68,68,0.3)",
                  borderBottomRightRadius: "4px",
                  color: "#fca5a5",
                }
              : {
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  borderBottomRightRadius: "4px",
                  color: "white",
                  opacity: isSending ? 0.7 : 1,
                }
          }
        >
          <span className="whitespace-pre-wrap break-words">{message.content}</span>
          {isError && (
            <span className="block text-[10px] mt-1 opacity-70">⚠ Not delivered</span>
          )}
        </div>

        <span className="text-[10px] mt-1 px-1" style={{ color: "rgba(255,255,255,0.25)" }}>
          {isSending ? "Sending…" : formatTime(message.timestamp)}
          {!isBot && !isSending && !isError && (
            <span className="ml-1" style={{ color: "#6366f1" }}>✓✓</span>
          )}
        </span>
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex gap-1 items-center h-4">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full"
          style={{
            background: "rgba(99,102,241,0.7)",
            animation: `typing-dot 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
      <style jsx>{`
        @keyframes typing-dot {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40%            { transform: scale(1);   opacity: 1;   }
        }
      `}</style>
    </div>
  );
}
