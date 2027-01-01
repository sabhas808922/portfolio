"use client";

import { useState, useRef, useEffect } from "react";
import { portfolioConfig } from "@/config/portfolio";

export default function TerminalApp() {
  const [history, setHistory] = useState<string[]>([
    "Welcome to AbhasOS Terminal v1.0.0",
    "Type 'help' to see available commands.",
    ""
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: Record<string, () => string | string[] | null> = {
    help: () => [
      "Available commands:",
      "  about    - Learn more about me",
      "  skills   - See my tech stack",
      "  projects - List my work",
      "  contact  - Get in touch",
      "  clear    - Clear terminal",
      "  help     - Show this help",
    ],
    about: () => portfolioConfig.bio,
    skills: () => portfolioConfig.skills.join(", "),
    projects: () => portfolioConfig.projects.map(p => `${p.title}: ${p.description}`).join("\n"),
    contact: () => `Email: ${portfolioConfig.email}\nGitHub: ${portfolioConfig.socials.github}`,
    clear: () => {
      setHistory([]);
      return null; // nothing to print, not even the prompt line
    },
  };

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const cmd = input.trim().toLowerCase();
    // hasOwn: otherwise inherited names like "constructor" count as commands
    const result = Object.hasOwn(commands, cmd) ? commands[cmd]() : `Command not found: ${cmd}`;
    setInput("");
    if (result === null) return;

    setHistory((prev) => [
      ...prev,
      `abhas@os:~$ ${input}`,
      ...(Array.isArray(result) ? result : [result]),
      ""
    ]);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  return (
    <div 
      className="flex flex-col h-full bg-black/80 font-mono text-green-400 p-4 text-sm"
      onClick={() => {
        // Don't steal focus while the visitor is selecting output to copy
        if (!window.getSelection()?.toString()) inputRef.current?.focus();
      }}
    >
      <div ref={scrollRef} className="flex-1 overflow-auto whitespace-pre-wrap mb-2 custom-scrollbar">
        {history.map((line, i) => (
          <div key={i} className={line.startsWith("abhas@os") ? "text-blue-400" : ""}>
            {line}
          </div>
        ))}
      </div>
      <form onSubmit={handleCommand} className="flex gap-2">
        <span className="text-blue-400 whitespace-nowrap">abhas@os:~$</span>
        <input
          ref={inputRef}
          aria-label="Terminal input"
          autoFocus
          className="bg-transparent border-none outline-none flex-1 min-w-0 text-green-400"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
      </form>
    </div>
  );
}
