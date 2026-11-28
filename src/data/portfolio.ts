export type ProjectCategory = "AI Engineering" | "AI Automation" | "Web & UI";

export type PlaceholderVariant =
  | "neural"
  | "workflow"
  | "dashboard"
  | "terminal"
  | "canvas";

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
  span: "wide" | "standard";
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
    "Took Bachelor of Science in Information Technology (BSIT) at STI College",
  avatar: "/images/profile.jpg",
  email: "jhonharryaga01@gmail.com",
  location: "Philippines",
  availability: "Available for AI & Web Projects",
  heroIntro:
    "Designing intelligent web applications, autonomous AI workflows, and tactile user interfaces that bridge engineered precision with human-centered design.",
  aboutStatement:
    "I build AI-powered systems, automated pipelines, and expressive web interfaces where every interaction feels intentional.",
  bioParagraphs: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Combining foundations from taking BSIT at STI College with hands-on AI engineering and UI design, I craft scalable digital products from architecture to micro-interaction.",
  ],
  coreDisciplines: [
    "AI Automation",
    "AI Integration",
    "AI Engineering",
    "Web Development",
    "UI Designing",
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
    id: "nexus-agent-orchestrator",
    indexLabel: "01",
    title: "Nexus Agent Orchestrator",
    category: "AI Automation",
    year: "2026",
    tagline:
      "Multi-step autonomous workflow engine connecting LLM agents to business webhooks and APIs.",
    summary:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet.",
    challenge:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas mattis. Sed convallis tristique sem. Proin ut ligula vel nunc egestas porttitor.",
    solution:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi lectus risus, iaculis vel, suscipit quis, luctus non, massa. Fusce ac turpis quis ligula lacinia aliquet.",
    highlights: [
      "Event-driven node graph with real-time execution telemetry",
      "Deterministic retry & structured JSON schema validation",
      "Role-scoped webhook triggers and human-in-the-loop approvals",
    ],
    techStack: ["Next.js", "TypeScript", "LangGraph", "Node.js", "Tailwind CSS"],
    placeholderVariant: "workflow",
    liveUrl: "https://example.com/nexus",
    repoUrl: "https://github.com/HarryCantCode",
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
    id: "ai-automation",
    indexLabel: "01",
    title: "AI Automation",
    eyebrow: "WORKFLOWS",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Designing autonomous multi-step pipelines, scheduled agent workflows, and webhook automations that eliminate repetitive manual tasks.",
    capabilities: [
      "Agentic Pipelines",
      "Webhook Orchestration",
      "API Triggers",
      "Task Scheduling",
    ],
    span: "wide",
  },
  {
    id: "ai-integration",
    indexLabel: "02",
    title: "Integrating AI to Websites & Apps",
    eyebrow: "PRODUCT INTEGRATION",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Embedding conversational copilots, smart search, and generative features directly into production web interfaces.",
    capabilities: [
      "Streaming LLM UI",
      "RAG Search",
      "Smart Forms",
      "API Connectors",
    ],
    span: "standard",
  },
  {
    id: "ai-engineering",
    indexLabel: "03",
    title: "AI Engineering",
    eyebrow: "SYSTEMS",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Architecting reliable prompt systems, structured outputs, context pipelines, and guardrails for predictable AI behavior.",
    capabilities: [
      "Prompt Architecture",
      "Structured Outputs",
      "Eval Harnesses",
      "Context Engineering",
    ],
    span: "standard",
  },
  {
    id: "web-development",
    indexLabel: "04",
    title: "Web Development",
    eyebrow: "FULL-STACK",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Engineering fast, accessible, SEO-ready web applications with modern TypeScript, React, and Next.js architectures.",
    capabilities: [
      "Next.js & React",
      "TypeScript",
      "REST & API Routes",
      "Core Web Vitals",
    ],
    span: "standard",
  },
  {
    id: "ui-designing",
    indexLabel: "05",
    title: "UI Designing",
    eyebrow: "CRAFT & MOTION",
    description:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Crafting cohesive design systems, responsive typography, and scroll-choreographed interfaces built for clarity.",
    capabilities: [
      "Design Systems",
      "Motion Choreography",
      "Prototyping",
      "WCAG AA Accessibility",
    ],
    span: "wide",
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
