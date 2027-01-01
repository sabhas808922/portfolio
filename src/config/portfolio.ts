export const portfolioConfig = {
  name: "Abhas Sharma",
  role: "Software Engineer",
  bio: "BTech Undergraduate | Staff+ Frontend Engineer | Product Architect",
  email: "abhas@example.com",
  /** Path to PDF in /public — drop your resume.pdf into the public/ folder */
  resumeUrl: "/resume.pdf",
  socials: {
    github: "https://github.com/sabhas808922",
    linkedin: "https://linkedin.com/in/abhas",
    twitter: "https://twitter.com/abhas",
  },
  skills: [
    "React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion",
    "Node.js", "PostgreSQL", "System Design", "UI/UX Design"
  ],
  // ── Skill categories for Quick Summary ────────────────────────────────────
  skillCategories: [
    { label: "Frontend",  skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"] },
    { label: "Backend",   skills: ["Node.js", "Express", "PostgreSQL", "Prisma", "REST APIs"] },
    { label: "Tools",     skills: ["Git", "Docker", "Vercel", "Figma", "VS Code"] },
    { label: "Concepts",  skills: ["System Design", "UI/UX Design", "Agile", "DSA"] },
  ],
  education: [
    {
      degree: "Bachelor of Technology",
      institution: "Your University Name",
      year: "2021 - 2025",
      gpa: "8.5 / 10",           // ← update
    }
  ],
  // ── Work experience ────────────────────────────────────────────────────────
  // Update with your real internships / jobs
  experience: [
    {
      id: "exp-1",
      role: "Frontend Engineer Intern",
      company: "Company Name",
      period: "Jun 2024 – Aug 2024",
      location: "Remote",
      description: "Built and shipped production React features serving 10k+ users. Reduced bundle size by 30% through code-splitting and lazy loading.",
      tech: ["React", "TypeScript", "Tailwind CSS"],
      type: "internship" as const,
    },
    {
      id: "exp-2",
      role: "Full Stack Developer",
      company: "Freelance",
      period: "Jan 2023 – Present",
      location: "Remote",
      description: "Designed and developed multiple full-stack web applications for clients across India, from concept to deployment.",
      tech: ["Next.js", "Node.js", "PostgreSQL"],
      type: "freelance" as const,
    },
  ],

  projects: [
    {
      id: "proj-1",
      title: "AbhasOS",
      description: "A desktop-operating-system-inspired portfolio built with Next.js and Framer Motion.",
      tech: ["Next.js", "TypeScript", "Tailwind", "Zustand"],
      link: "#",
      github: "#",
      image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=2070",
    }
  ],

  // ── Coding & Social Profiles ──────────────────────────────────────────────
  // Live stats (LeetCode, Codeforces, GitHub) are fetched at runtime via API routes.
  // Static stats (CodeChef, GFG, HackerRank, AtCoder) — update the numbers below to keep them accurate.
  codingProfiles: {
    leetcode: {
      username: "parsec_01",
      profileUrl: "https://leetcode.com/u/parsec_01/",
      fallback: { solved: 450, easy: 180, medium: 220, hard: 50, rank: 85000, acceptance: 62 },
    },
    codeforces: {
      handle: "sharmaabhas.0803",
      profileUrl: "https://codeforces.com/profile/sharmaabhas.0803",
      fallback: { rating: 1647, maxRating: 1750, rank: "Expert", contests: 42 },
    },
    github: {
      username: "sabhas808922",
      profileUrl: "https://github.com/sabhas808922",
      fallback: { repos: 30, followers: 120, following: 60, stars: 85 },
    },
    codechef: {
      handle: "parsec01",
      profileUrl: "https://www.codechef.com/users/parsec01",
      stars: 4,
      rating: 1823,
      highestRating: 1956,
      globalRank: 3200,
      solved: 280,
    },
    gfg: {
      username: "parsec01",
      profileUrl: "https://www.geeksforgeeks.org/profile/parsec01",
      score: 1540,
      solved: 320,
      streak: 45,
      instituteRank: 12,
    },
    hackerrank: {
      username: "abhassharma_dev",
      profileUrl: "https://www.hackerrank.com/profile/abhassharma_dev",
      stars: 5,
      badges: 14,
      certifications: ["Problem Solving", "Python", "SQL"],
    },
    atcoder: {
      username: "abhas",
      profileUrl: "https://atcoder.jp/users/abhas",
      rating: 912,
      rank: "Brown",
      contests: 18,
    },
  },

};

export const desktopIcons = [
  { id: "about",    name: "About Me",    appId: "about",    icon: "user" },
  { id: "projects", name: "Projects",    appId: "projects", icon: "folder" },
  { id: "resume",   name: "Resume",      appId: "resume",   icon: "file-text" },
  { id: "contact",  name: "Message Me",  appId: "contact",  icon: "message-circle" },
  { id: "social",   name: "Social Hub",  appId: "social",   icon: "globe" },
  { id: "gallery",  name: "Gallery",     appId: "gallery",  icon: "image" },
  { id: "terminal", name: "Terminal",    appId: "terminal", icon: "terminal" },
  { id: "readme",   name: "README.md",   appId: "readme",   icon: "book-open" },
];

export const dockApps = [
  { id: "about",    name: "About Me",   appId: "about",    icon: "user" },
  { id: "projects", name: "Projects",   appId: "projects", icon: "folder" },
  { id: "social",   name: "Social Hub", appId: "social",   icon: "globe" },
  { id: "terminal", name: "Terminal",   appId: "terminal", icon: "terminal" },
  { id: "contact",  name: "Message Me", appId: "contact",  icon: "message-circle" },
  { id: "settings", name: "Settings",   appId: "settings", icon: "settings" },
];
