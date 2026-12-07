export type ProjectCategory = "AI Engineering" | "AI Automation" | "Web & UI";

export type PlaceholderVariant =
  | "neural"
  | "workflow"
  | "dashboard"
  | "terminal"
  | "canvas";

export interface ProjectImage {
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectItem {
  id: string;
  indexLabel: string;
  title: string;
  category: ProjectCategory;
  year: string;
  tagline: string;
  summary: string;
  challenge: string;
  solution: string;
  highlights: string[];
  techStack: string[];
  placeholderVariant: PlaceholderVariant;
  images?: ProjectImage[];
  liveUrl: string;
  repoUrl: string;
}

export interface SkillPillar {
  id: string;
  indexLabel: string;
  title: string;
  eyebrow: string;
  description: string;
  capabilities: string[];
  span: "wide" | "standard" | "compact";
}

export interface TimelineItem {
  id: string;
  period: string;
  title: string;
  organization: string;
  description: string;
  tags: string[];
}

export interface SocialLink {
  label: string;
  handle: string;
  href: string;
}

export const PROFILE = {
  name: "Harry Aga",
  shortMark: "HA",
  role: "AI Engineer & Web/UI Developer",
  school: "BSIT — STI College",
  educationDetail:
    "Took Bachelor of Science in Information Technology (BSIT) at STI College, where I have developed a strong foundation in software engineering, web development, and AI technologies. Through academic training and hands-on projects, I continue to expand my expertise in building intelligent applications, automation systems, and impactful digital experiences.",
  avatar: "/images/profile.jpg",
  email: "jhonharryaga01@gmail.com",
  location: "Philippines",
  availability: "Available for AI & Web Projects",
  heroIntro:
    "Designing and developing scalable web applications, integrate AI into real-world products, and build automation systems that simplify operations and deliver meaningful user experiences.",
  aboutStatement:
    "I build intelligent web applications, AI-powered solutions, and automation systems that simplify complex workflows.",
  bioParagraphs: [
    "I am an AI Software Engineer specializing in modern web development, intelligent automation, and AI-powered software solutions. Passionate about turning ambitious ideas into impactful digital products, I design and build systems that streamline operations, empower users, and simplify complex workflows. My approach combines technical precision with thoughtful design to create scalable, reliable, and user-focused experiences that drive real-world results.",
  ],
  coreDisciplines: [
    "AI Integration",
    "Workflow Automation",
    "Frontend Development",
    "Backend Development",
    "UI/UX Design",
    "System Architecture",
  ],
  socials: [
    {
      label: "Facebook",
      handle: "mnace2society",
      href: "https://www.facebook.com/mnace2society",
    },
    {
      label: "Github",
      handle: "HarryCantCode",
      href: "https://github.com/HarryCantCode",
    },
    {
      label: "Instagram",
      handle: "mncexry",
      href: "https://www.instagram.com/mncexry/",
    },
  ] as SocialLink[],
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: "free-ai-agent-browser",
    indexLabel: "01",
    title: "Free Lightweight Browser Automation AI Agent",
    category: "AI Automation",
    year: "2026",
    tagline:
      "Lightweight Python CLI agent automating live Edge, Chrome, and Chromium workflows on the free-tier Gemini API.",
    summary:
      "A lightweight Python CLI agent that automates real-world browser workflows such as composing and reading emails, playing YouTube videos/music, messaging on social media, and scraping structured data—inside a live, visible Microsoft Edge, Chrome, or Chromium window. Built to run on the free-tier Gemini API, it replaces expensive screenshot-based vision loops with a custom DOM Page Distiller that extracts compact, numbered interactive elements (including Shadow DOM and iframes), pairs them with configurable safety trust modes and SQLite crash-recovery memory, and supports automatic multi-provider LLM failover.",
    challenge:
      "Screenshot-based browser vision agents burn high token quotas, hit free-tier rate limits quickly, lose authenticated sessions across runs, and risk executing unintended sensitive or destructive actions on live user accounts.",
    solution:
      "Replaced vision loops with a custom DOM PageDistiller over CDP-attached persistent profiles, paired with ordered multi-key/multi-provider LLM failover, a four-mode SafetyGuard approval gate, and SQLite state persistence for crash recovery and dataset export.",
    highlights: [
      "Built a custom PageDistiller that reads deep DOM trees (including Shadow DOM and iframes) and distills pages into compact, numbered interactive snapshots. This cuts token usage and latency compared to vision-based screenshot loops.",
      "Implemented an ordered failover chain across multiple Gemini API keys, fallback Gemini models, and OpenAI-compatible providers (Groq, OpenRouter, OpenAI, Ollama). Configurable speed profiles (fast, normal, careful) and backoff delays keep tasks running smoothly under free-tier rate limits.",
      "Engineered a SafetyGuard with four explicit trust modes (strict, balanced, readonly, turbo) to gate sensitive actions, domain transitions, and destructive operations before execution.",
      "Connects to a live, user-authenticated browser session over local or remote CDP using isolated persistent profiles (profiles/edge), eliminating repeated logins.",
      "Persists task progress, user preferences, and scraped datasets (tables, cards, links) in SQLite for crash recovery and recall. Includes one-command exports to CSV, JSON, and Markdown.",
    ],
    techStack: ["Python", "Playwright", "Gemini API", "SQLite"],
    placeholderVariant: "terminal",
    images: [
      {
        src: "/images/projects/ai-agent/1-terminal.png",
        alt: "Free Lightweight Browser Automation AI Agent CLI startup showing CDP attachment to Microsoft Edge on port 9222 and active Gemini model failover",
        caption: "1. CLI Startup & CDP Browser Attachment",
      },
      {
        src: "/images/projects/ai-agent/2-prompt.png",
        alt: "Verified prompt and generated execution checklist in the CLI before running browser automation steps",
        caption: "2. Prompt Verification & Execution Checklist",
      },
      {
        src: "/images/projects/ai-agent/3-output.png",
        alt: "Live Microsoft Edge window playing the requested YouTube video alongside the completed Task #71 CLI summary",
        caption: "3. Live Browser Execution & Task Summary",
      },
      {
        src: "/images/projects/ai-agent/4-webui.png",
        alt: "Browser AI Agent web dashboard showing attached Microsoft Edge session, Trust Mode controls, live execution checklist for Task #113, and active LLM failover statistics",
        caption: "4. Web UI Dashboard & Live Failover Stats",
      },
    ],
    liveUrl: "https://github.com/HarryCantCode/Free-AI-Agent-for-browser",
    repoUrl: "https://github.com/HarryCantCode/Free-AI-Agent-for-browser",
  },
  {
    id: "synthwave-rag-copilot",
    indexLabel: "02",
    title: "Synthwave Knowledge Copilot",
    category: "AI Engineering",
    year: "2026",
    tagline:
      "Context-aware RAG assistant embedded directly into web portals with cited inline answers.",
    summary:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur sodales ligula in libero. Sed dignissim lacinia nunc. Curabitur tortor. Pellentesque nibh.",
    challenge:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean quam. In scelerisque sem at dolor. Maecenas mattis. Sed convallis tristique sem.",
    solution:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia Curae.",
    highlights: [
      "Hybrid semantic + keyword vector retrieval with source citations",
      "Streaming token UI with graceful abort and fallback states",
      "Automated evaluation harness tracking grounding accuracy",
    ],
    techStack: ["React", "TypeScript", "OpenAI API", "pgvector", "Vercel AI SDK"],
    placeholderVariant: "neural",
    liveUrl: "https://example.com/synthwave",
    repoUrl: "https://github.com/HarryCantCode",
  },
  {
    id: "pulse-commerce-ai",
    indexLabel: "03",
    title: "Pulse Smart Commerce UI",
    category: "Web & UI",
    year: "2025",
    tagline:
      "High-contrast editorial storefront integrating natural-language product discovery and design tokens.",
    summary:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Praesent mauris. Fusce nec tellus sed augue semper porta. Mauris massa. Vestibulum lacinia arcu eget nulla.",
    challenge:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos.",
    solution:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur sit amet mauris. Morbi in dui quis est pulvinar ullamcorper.",
    highlights: [
      "Conversational search bar translating intent into structured filters",
      "Tokenized design system built for WCAG AA contrast & responsive grids",
      "60fps scroll choreography with zero layout shift (CLS < 0.02)",
    ],
    techStack: ["Next.js", "Tailwind CSS", "Motion", "GSAP", "TypeScript"],
    placeholderVariant: "canvas",
    liveUrl: "https://example.com/pulse",
    repoUrl: "https://github.com/HarryCantCode",
  },
  {
    id: "automata-ops-desk",
    indexLabel: "04",
    title: "Automata Support Triage",
    category: "AI Automation",
    year: "2025",
    tagline:
      "Zero-touch ticket classification, sentiment routing, and draft-reply pipeline for support teams.",
    summary:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla facilisi. Integer lacinia sollicitudin massa. Cras metus. Sed aliquet risus a tortor.",
    challenge:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer id quam. Morbi mi. Quisque nisl felis, venenatis tristique, dignissim in, ultrices sit amet, augue.",
    solution:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Proin sodales libero eget ante. Nulla quam. Aenean laoreet.",
    highlights: [
      "Automated SLA prioritization via structured LLM classification",
      "Slack & email digest bots with instant one-click escalation",
      "Audit trail dashboard displaying latency and confidence metrics",
    ],
    techStack: ["Python", "FastAPI", "Next.js", "Webhooks", "PostgreSQL"],
    placeholderVariant: "terminal",
    liveUrl: "https://example.com/automata",
    repoUrl: "https://github.com/HarryCantCode",
  },
  {
    id: "prism-design-studio",
    indexLabel: "05",
    title: "Prism Interface Workbench",
    category: "Web & UI",
    year: "2025",
    tagline:
      "Interactive UI prototyping workbench with AI-assisted component token generation and live preview.",
    summary:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum nisi lectus, commodo ac, facilisis ac, ultricies eu, pede. Ut orci risus, accumsan porttitor.",
    challenge:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aliquam erat volutpat. Nam dui mi, tincidunt quis, accumsan porttitor, facilisis luctus, metus.",
    solution:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Phasellus ultrices nulla quis nibh. Quisque a lectus. Donec consectetuer ligula vulputate sem tristique cursus.",
    highlights: [
      "Real-time CSS custom property inspector & WCAG contrast checker",
      "AI-assisted layout variants exported straight to React + Tailwind",
      "Keyboard-first command palette and accessible component states",
    ],
    techStack: ["React", "TypeScript", "CSS Tokens", "Radix Primitives", "GSAP"],
    placeholderVariant: "dashboard",
    liveUrl: "https://example.com/prism",
    repoUrl: "https://github.com/HarryCantCode",
  },
];

export const SKILL_PILLARS: SkillPillar[] = [
  {
    id: "ai-integration",
    indexLabel: "01",
    title: "AI Integration",
    eyebrow: "INTELLIGENT PRODUCTS",
    description:
      "Embedding LLMs, RAG pipelines, conversational copilots, and context-aware features directly into production websites and applications.",
    capabilities: [
      "Streaming LLM UI",
      "RAG Search",
      "Prompt Systems",
      "Model APIs",
    ],
    span: "wide",
  },
  {
    id: "workflow-automation",
    indexLabel: "02",
    title: "Workflow Automation",
    eyebrow: "OPERATIONS",
    description:
      "Designing autonomous multi-step pipelines, scheduled agent workflows, and webhook integrations that eliminate repetitive manual tasks.",
    capabilities: [
      "Agentic Pipelines",
      "Webhook Orchestration",
      "Task Scheduling",
      "API Triggers",
    ],
    span: "compact",
  },
  {
    id: "frontend-development",
    indexLabel: "03",
    title: "Frontend Development",
    eyebrow: "CLIENT ENGINEERING",
    description:
      "Building fast, responsive, accessible web interfaces with Next.js, React, TypeScript, and fluid scroll-choreographed interactions.",
    capabilities: [
      "Next.js & React",
      "TypeScript",
      "Tailwind CSS",
      "Core Web Vitals",
    ],
    span: "compact",
  },
  {
    id: "backend-development",
    indexLabel: "04",
    title: "Backend Development",
    eyebrow: "SERVICES & DATA",
    description:
      "Engineering reliable APIs, server-side business logic, authentication flows, and database schemas built for real-world scale.",
    capabilities: [
      "REST & API Routes",
      "Node.js & Python",
      "Database Design",
      "Auth & Security",
    ],
    span: "wide",
  },
  {
    id: "ui-ux-design",
    indexLabel: "05",
    title: "UI/UX Design",
    eyebrow: "CRAFT & MOTION",
    description:
      "Crafting cohesive design systems, clear visual hierarchy, and intuitive user flows grounded in WCAG AA accessibility.",
    capabilities: [
      "Design Systems",
      "Motion Choreography",
      "Prototyping",
      "WCAG AA Accessibility",
    ],
    span: "standard",
  },
  {
    id: "system-architecture",
    indexLabel: "06",
    title: "System Architecture",
    eyebrow: "INFRASTRUCTURE",
    description:
      "Structuring modular, maintainable software systems that connect frontend, backend, data pipelines, and AI services seamlessly.",
    capabilities: [
      "Modular Design",
      "Service Integration",
      "Scalability",
      "Reliability",
    ],
    span: "standard",
  },
];

export const TIMELINE_ITEMS: TimelineItem[] = [
  {
    id: "sti-college",
    period: "EDUCATION",
    title: "Bachelor of Science in Information Technology (BSIT)",
    organization: "STI College",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Built strong foundations in information technology, software engineering principles, database design, and systems analysis.",
    tags: ["BSIT", "Information Technology", "Systems Analysis"],
  },
  {
    id: "web-ui-craft",
    period: "FOUNDATION",
    title: "Full-Stack Web Development & UI Design",
    organization: "Independent Projects",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Focused on modern frontend engineering, tokenized design systems, responsive grids, and expressive scroll-driven experiences.",
    tags: ["Next.js", "TypeScript", "UI Design", "Tailwind CSS"],
  },
  {
    id: "ai-integration-era",
    period: "EXPANSION",
    title: "Integrating AI into Websites & Applications",
    organization: "Applied Product Engineering",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Transitioned into embedding LLMs, vector search, and real-time streaming assistants directly inside modern web apps.",
    tags: ["LLM UX", "RAG", "API Integration"],
  },
  {
    id: "ai-engineering-automation",
    period: "CURRENT FOCUS",
    title: "AI Engineering & Autonomous Automation",
    organization: "Harry Aga Studio",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Architecting end-to-end AI automation pipelines, multi-agent workflows, and bespoke intelligent web platforms.",
    tags: ["AI Automation", "AI Engineering", "Agent Workflows"],
  },
];
