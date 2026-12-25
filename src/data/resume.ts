export interface ChapterMetric {
  value: string;
  label: string;
}

export interface SkillGroup {
  name: string;
  accent: string;
  items: string[];
}

export interface ResumeExperience {
  role: string;
  company: string;
  period: string;
  location: string;
  bullets: string[];
}

export interface ResumeEducation {
  degree: string;
  institution: string;
  period: string;
  location: string;
  note?: string;
}

export type DeskZoneCategory = 'work' | 'project' | 'education' | 'contact';

export interface DeskZone {
  id: string;
  index: number;
  shortLabel: string;
  category: DeskZoneCategory;
  era: string;
  title: string;
  organization: string;
  location: string;
  summary: string;
  metrics: ChapterMetric[];
  bullets: string[];
  skills: string[];
  accent: string;
  padPosition: [number, number]; // [x, z] on desk
  padRadius: number;
  billboardPosition: [number, number, number];
  billboardRotationY: number;
  warpYaw: number;
}

export interface KeyboardKeySpec {
  id: string;
  label: string;
  skillToast: string;
  x: number; // local X relative to keyboard center
  z: number; // local Z relative to keyboard center
  w: number;
  d: number;
  accent: string;
  isSpace?: boolean;
}

export const PROFILE = {
  name: 'Nashit Budhwani',
  initials: 'NB',
  headline: 'AI & Full-Stack Software Engineer',
  tagline: 'Building agentic AI systems, LLM workflows, and high-integrity full-stack software.',
  location: 'Frankfurt, Germany',
  phone: '+49 157 57914888',
  email: 'nashitnoorali78@gmail.com',
  linkedin: 'https://www.linkedin.com/in/nashitbudhwani/',
  linkedinLabel: 'linkedin.com/in/nashitbudhwani',
  github: 'https://github.com/budhwani23',
  githubLabel: 'github.com/budhwani23',
} as const;

export const SKILL_GROUPS: SkillGroup[] = [
  {
    name: 'AI & Agentic Coding Tools',
    accent: '#0891b2',
    items: [
      'Cursor',
      'Claude Code',
      'GitHub Copilot',
      'GPT-4',
      'Claude',
      'LLM APIs',
      'Agent Skills',
      'AI Agents',
      'LLM Evals',
      'Prompt Engineering',
      'RAG',
      'NLP',
      'Model Evaluation',
      'Vector Databases',
      'LangChain',
    ],
  },
  {
    name: 'Full-Stack & Programming',
    accent: '#7c3aed',
    items: [
      'Python',
      'Node.js',
      'TypeScript',
      'JavaScript',
      'SQL',
      'ReactJS',
      'NestJS',
      'ExpressJS',
      'Django',
      'Flask',
    ],
  },
  {
    name: 'APIs, Data & Cloud',
    accent: '#059669',
    items: [
      'RESTful APIs',
      'WebSockets',
      'SDK Integration',
      'PostgreSQL',
      'MongoDB',
      'Azure',
      'Google Cloud Run',
      'Docker',
      'Git',
      'CI/CD',
      'Playwright',
      'Vitest',
      'Data Pipelines',
    ],
  },
  {
    name: 'Languages',
    accent: '#d97706',
    items: ['English (C1)', 'Deutsch (A1–A2, continually learning)'],
  },
];

export const DESK_ZONES: DeskZone[] = [
  {
    id: 'xsolla',
    index: 0,
    shortLabel: 'Xsolla AI',
    category: 'work',
    era: 'Sep 2026 – Nov 2026',
    title: 'AI Intern',
    organization: 'Xsolla',
    location: 'Remote',
    summary:
      'Built agentic coding skills for the Xsolla AI Kit, a Slack AI helper, Cloud Run event sync automation, and React PayStation checkout blocks.',
    metrics: [
      { value: '75/78', label: 'Rules <65ms' },
      { value: '42', label: 'Merged PRs' },
      { value: '19/20', label: 'Agent Eval' },
    ],
    bullets: [
      'Built agent skills for the Xsolla AI Kit letting AI coding agents (Claude Code, Cursor, Codex) build and validate shops via the Xsolla CLI; ported 75 of 78 validation rules to Python with 195 unit tests, catching 10/10 seeded-error shops with 0 false positives in under 65 ms.',
      'Shipped a listing-import skill building store pages from Steam, Google Play and App Store listings (89–91% field extraction) with guarded writes; raised CLI coverage of skill actions from 0% to 90% and cut credential steps from 10 to 2, verified by a 20-run eval.',
      'Built the Events Helper, a Slack AI agent answering event questions from Jira, Confluence, Slack and Sheets; pilot answered 19/20 test questions correctly with all 5 guardrails holding.',
      'Delivered Event Attendee Sync, a TypeScript mini-app and Cloud Run backend syncing approved travellers onto Jira epics for 300+ events/year; 42 merged PRs, Vitest 79/79, Playwright 10/10.',
      'Built 6 React purchase-page blocks with PayStation checkout for x.la game pages; filed 12 platform bugs, incl. a bearer-token leak.',
    ],
    skills: [
      'Agent Skills',
      'AI Agents',
      'Claude Code',
      'Cursor',
      'LLM Evals',
      'Python',
      'TypeScript',
      'ReactJS',
      'Google Cloud Run',
      'Vitest',
      'Playwright',
    ],
    accent: '#e11d48',
    padPosition: [-26, -12],
    padRadius: 4.3,
    billboardPosition: [-31.5, 4.4, -18.5],
    billboardRotationY: 0.48,
    warpYaw: -0.65,
  },
  {
    id: 'blueocean',
    index: 1,
    shortLabel: 'Blue Ocean',
    category: 'work',
    era: 'Oct 2024 – Sep 2025',
    title: 'Software Engineer II (AI Automation & Full-Stack)',
    organization: 'Blue Ocean Strategic Partners',
    location: 'Pittsburgh, PA, USA (Remote)',
    summary:
      'Shipped a customer-facing Bond Management System with Liberty Mutual for 50+ legal & insurance entities and AI-accelerated internal API tools.',
    metrics: [
      { value: '$200K+', label: 'Annual Savings' },
      { value: '35%', label: 'Faster Cases' },
      { value: '60%', label: 'Faster Reports' },
    ],
    bullets: [
      'Shipped a customer-facing Bond Management System with Liberty Mutual for 50+ legal and insurance entities, accelerating case resolution by 35% and saving over $200K annually.',
      'Built applications and integrations on top of internal and third-party APIs, using AI-assisted development to move faster and cut reporting cycle time by 60%.',
    ],
    skills: ['TypeScript', 'ReactJS', 'Node.js', 'RESTful APIs', 'SDK Integration', 'SQL', 'Azure', 'Data Pipelines', 'Cursor', 'GitHub Copilot'],
    accent: '#d97706',
    padPosition: [-28, 12],
    padRadius: 4.3,
    billboardPosition: [-31.5, 4.3, 4.5],
    billboardRotationY: 0.52,
    warpYaw: -0.7,
  },
  {
    id: 'logiciel',
    index: 2,
    shortLabel: 'Logiciel AI',
    category: 'work',
    era: 'Jul 2024 – Oct 2024',
    title: 'AI/ML Engineer (Generative AI & Full-Stack)',
    organization: 'Logiciel Services',
    location: 'Karachi, Pakistan',
    summary:
      'Shipped multimodal GPT chat apps, vector-backed RAG workflows (Qdrant, Milvus, Chroma), and prompt/model eval suites.',
    metrics: [
      { value: '+45%', label: 'Decision Speed' },
      { value: '-50%', label: 'Manual QA' },
      { value: '95%', label: 'Uptime' },
    ],
    bullets: [
      'Built and shipped LLM-powered multimodal chat applications using GPT APIs and prompt engineering, turning text and image data into actionable insights and improving decision turnaround by 45%.',
      'Implemented RAG (Retrieval-Augmented Generation) workflows with vector databases (Qdrant, Milvus, Chroma) to enhance context retrieval, improving response accuracy and relevance for real users.',
      'Ran prompt engineering and model evaluation experiments to validate that AI features actually worked, cutting manual QA overhead by 50% and sustaining 95% uptime.',
    ],
    skills: ['GPT-4', 'LLM APIs', 'RAG', 'Vector Databases', 'Prompt Engineering', 'Model Evaluation', 'LLM Evals', 'LangChain', 'Python'],
    accent: '#7c3aed',
    padPosition: [-12, -25],
    padRadius: 4.1,
    billboardPosition: [-12.5, 4.3, -32],
    billboardRotationY: 0.14,
    warpYaw: 0,
  },
  {
    id: 'koderlabs',
    index: 3,
    shortLabel: 'KoderLabs',
    category: 'work',
    era: 'Aug 2023 – Jul 2024',
    title: 'Associate Software Engineer (Backend & APIs)',
    organization: 'KoderLabs',
    location: 'Karachi, Pakistan',
    summary:
      'Engineered NestJS REST/WebSocket backend services and CI/CD automated test suites to boost scalability and slash post-deploy incidents.',
    metrics: [
      { value: '2.5x', label: 'Scalability' },
      { value: '-25%', label: 'Latency' },
      { value: '-40%', label: 'Incidents' },
    ],
    bullets: [
      'Engineered backend services and REST/WebSocket API integrations using NestJS (Node.js + TypeScript), improving system scalability by 2.5x and reducing latency by 25%.',
      'Built automated testing suites integrated with CI/CD workflows, reducing post-deployment incidents by 40% and accelerating release cycles.',
    ],
    skills: ['NestJS', 'Node.js', 'TypeScript', 'RESTful APIs', 'WebSockets', 'CI/CD', 'Docker', 'PostgreSQL'],
    accent: '#059669',
    padPosition: [12, -25],
    padRadius: 4.1,
    billboardPosition: [13, 4.3, -32],
    billboardRotationY: -0.15,
    warpYaw: 0,
  },
  {
    id: 'frankfurt',
    index: 4,
    shortLabel: 'Learnable.ai',
    category: 'project',
    era: 'Oct 2025 – Present',
    title: 'M.S. High Integrity Systems & Learnable.ai',
    organization: 'Frankfurt University of Applied Sciences',
    location: 'Frankfurt, Germany',
    summary:
      'Graduate studies in reliable high-integrity systems in Germany plus Learnable.ai — turning lecture PDFs & recordings into quizzes and 3Blue1Brown-style animated videos.',
    metrics: [
      { value: 'M.S.', label: 'High Integrity' },
      { value: 'GPT-4', label: 'Multimodal RAG' },
      { value: '3B1B', label: 'Explainer Videos' },
    ],
    bullets: [
      'M.S. High Integrity Systems (Oct 2025 – Present), Frankfurt University of Applied Sciences, Frankfurt, Germany.',
      'Learnable.ai (AI Learning Assistant): Self-directed build of an LLM-powered multimodal assistant using GPT-4, RAG architecture, and prompt engineering to turn lecture PDFs, notes, and recordings into context-aware summaries and quizzes.',
      'Built an AI explainer-video generator producing 3Blue1Brown- and Khan Academy-style animated explanations.',
    ],
    skills: ['GPT-4', 'RAG', 'Prompt Engineering', 'Python', 'ReactJS', 'Django', 'Flask', 'Deutsch (A1–A2)', 'English (C1)'],
    accent: '#0891b2',
    padPosition: [26, -12],
    padRadius: 4.3,
    billboardPosition: [32.5, 4.5, -18.5],
    billboardRotationY: -0.5,
    warpYaw: 0.7,
  },
  {
    id: 'fast',
    index: 5,
    shortLabel: 'FAST CS',
    category: 'education',
    era: 'Aug 2020 – Jun 2024',
    title: 'B.S. Computer Science',
    organization: 'FAST — National University of Computer & Emerging Sciences',
    location: 'Karachi, Pakistan',
    summary:
      'Computer science fundamentals across algorithms, AI/NLP, distributed systems, and databases with 5x Dean’s List honors.',
    metrics: [
      { value: '3.58 / 4.0', label: 'CGPA' },
      { value: '1.6', label: 'German Grade' },
      { value: '5x', label: "Dean's List" },
    ],
    bullets: [
      'CGPA: 3.58 / 4.0 (German Grade: 1.6) | Dean’s List (5x).',
      'Strong core foundation in algorithms, systems engineering, databases, software architecture, and NLP.',
      'Balanced final-year studies with full-time backend engineering at KoderLabs.',
    ],
    skills: ['Python', 'JavaScript', 'SQL', 'PostgreSQL', 'Git', 'NLP'],
    accent: '#ea580c',
    padPosition: [28, 12],
    padRadius: 4.3,
    billboardPosition: [31.5, 4.3, 4.5],
    billboardRotationY: -0.52,
    warpYaw: 0.7,
  },
  {
    id: 'contact',
    index: 6,
    shortLabel: 'Contact',
    category: 'contact',
    era: "Let's Build",
    title: 'Contact & Skills Board',
    organization: 'Open to AI & Full-Stack Engineering Roles',
    location: 'Frankfurt, Germany · Remote / EU',
    summary:
      'Kick the soccer ball into the goal or grab my contact details below! Always excited to talk agentic AI systems, LLM evals, and full-stack engineering.',
    metrics: [
      { value: '42+', label: 'Xsolla PRs' },
      { value: '$200K+', label: 'Savings Built' },
      { value: 'C1 / A2', label: 'EN / DE' },
    ],
    bullets: [
      'Based in Frankfurt, Germany — available for AI Engineering, Agentic Systems, and Full-Stack roles.',
      'Languages: English (C1), Deutsch (A1–A2, continually learning).',
      'Copy my email below, jump to LinkedIn/GitHub, or open the print-ready 2D Resume.',
    ],
    skills: ['Claude Code', 'Cursor', 'Agent Skills', 'RAG', 'LLM Evals', 'Python', 'TypeScript', 'ReactJS', 'NestJS', 'Google Cloud Run', 'Docker'],
    accent: '#0284c7',
    padPosition: [14, 22],
    padRadius: 4.3,
    billboardPosition: [18.5, 4.3, 15.8],
    billboardRotationY: -0.35,
    warpYaw: 0.35,
  },
];

// Central Giant Mechanical Keyboard placed at world [0, 0, -4]
export const KEYBOARD_ORIGIN: [number, number, number] = [0, 0, -4];

export const KEYBOARD_KEYS: KeyboardKeySpec[] = [
  // Row 1 (AI & Agents)
  { id: 'ai', label: 'AI', skillToast: 'AI Agents & LLMs', x: -6.8, z: -2.6, w: 2.8, d: 2.0, accent: '#0891b2' },
  { id: 'rag', label: 'RAG', skillToast: 'RAG (Qdrant · Milvus · Chroma)', x: -3.4, z: -2.6, w: 2.8, d: 2.0, accent: '#7c3aed' },
  { id: 'llm', label: 'LLM', skillToast: 'GPT-4 · Claude · LLM APIs', x: 0, z: -2.6, w: 2.8, d: 2.0, accent: '#e11d48' },
  { id: 'evals', label: 'EVALS', skillToast: 'LLM Evals & Guardrails', x: 3.4, z: -2.6, w: 2.8, d: 2.0, accent: '#d97706' },
  { id: 'agent', label: 'AGENT', skillToast: 'Agent Skills (Claude Code · Cursor)', x: 6.8, z: -2.6, w: 2.8, d: 2.0, accent: '#0284c7' },
  // Row 2 (Languages & Frameworks)
  { id: 'py', label: 'PY', skillToast: 'Python (FastAPI · Django · Flask)', x: -6.8, z: -0.1, w: 2.8, d: 2.0, accent: '#ca8a04' },
  { id: 'ts', label: 'TS', skillToast: 'TypeScript & JavaScript', x: -3.4, z: -0.1, w: 2.8, d: 2.0, accent: '#2563eb' },
  { id: 'react', label: 'REACT', skillToast: 'ReactJS + Vite + Three.js', x: 0, z: -0.1, w: 2.8, d: 2.0, accent: '#0891b2' },
  { id: 'nest', label: 'NEST', skillToast: 'NestJS · Node.js · WebSockets', x: 3.4, z: -0.1, w: 2.8, d: 2.0, accent: '#e11d48' },
  { id: 'sql', label: 'SQL', skillToast: 'PostgreSQL · MongoDB · Pipelines', x: 6.8, z: -0.1, w: 2.8, d: 2.0, accent: '#059669' },
  // Row 3 (Cloud, Tools & Launch Spacebar)
  { id: 'cloud', label: 'CLOUD', skillToast: 'Google Cloud Run · Azure', x: -7.1, z: 2.45, w: 2.4, d: 1.9, accent: '#0284c7' },
  { id: 'docker', label: 'DOCK', skillToast: 'Docker · CI/CD · Playwright', x: -4.4, z: 2.45, w: 2.4, d: 1.9, accent: '#4f46e5' },
  {
    id: 'space',
    label: 'SPACE  ▲  LAUNCH',
    skillToast: 'SPACE LAUNCH!',
    x: 0.4,
    z: 2.45,
    w: 6.2,
    d: 1.95,
    accent: '#f97316',
    isSpace: true,
  },
  { id: 'git', label: 'GIT', skillToast: 'Git · Vitest · 42 PRs', x: 4.9, z: 2.45, w: 2.1, d: 1.9, accent: '#ea580c' },
  { id: 'lang', label: 'EN/DE', skillToast: 'English C1 · Deutsch A1–A2', x: 7.3, z: 2.45, w: 2.1, d: 1.9, accent: '#059669' },
];

export const RESUME_EXPERIENCE: ResumeExperience[] = [
  {
    role: 'AI Intern',
    company: 'Xsolla',
    period: 'Sep 2026 – Nov 2026',
    location: 'Remote',
    bullets: [
      'Built agent skills for the Xsolla AI Kit letting AI coding agents (Claude Code, Cursor, Codex) build and validate shops via the Xsolla CLI; ported 75 of 78 validation rules to Python with 195 unit tests, catching 10/10 seeded-error shops with 0 false positives in under 65 ms.',
      'Shipped a listing-import skill building store pages from Steam, Google Play and App Store listings (89–91% field extraction) with guarded writes; raised CLI coverage of skill actions from 0% to 90% and cut credential steps from 10 to 2, verified by a 20-run eval.',
      'Built the Events Helper, a Slack AI agent answering event questions from Jira, Confluence, Slack and Sheets; pilot answered 19/20 test questions correctly with all 5 guardrails holding.',
      'Delivered Event Attendee Sync, a TypeScript mini-app and Cloud Run backend syncing approved travellers onto Jira epics for 300+ events/year; 42 merged PRs, Vitest 79/79, Playwright 10/10.',
      'Built 6 React purchase-page blocks with PayStation checkout for x.la game pages; filed 12 platform bugs, incl. a bearer-token leak.',
    ],
  },
  {
    role: 'Software Engineer II (AI Automation & Full-Stack Solutions)',
    company: 'Blue Ocean Strategic Partners',
    period: 'Oct 2024 – Sep 2025',
    location: 'Pittsburgh, PA, USA (Remote)',
    bullets: [
      'Shipped a customer-facing Bond Management System with Liberty Mutual for 50+ legal and insurance entities, accelerating case resolution by 35% and saving over $200K annually.',
      'Built applications and integrations on top of internal and third-party APIs, using AI-assisted development to move faster and cut reporting cycle time by 60%.',
    ],
  },
  {
    role: 'AI/ML Engineer (Generative AI & Full-Stack)',
    company: 'Logiciel Services',
    period: 'Jul 2024 – Oct 2024',
    location: 'Karachi, Pakistan',
    bullets: [
      'Built and shipped LLM-powered multimodal chat applications using GPT APIs and prompt engineering, turning text and image data into actionable insights and improving decision turnaround by 45%.',
      'Implemented RAG (Retrieval-Augmented Generation) workflows with vector databases (Qdrant, Milvus, Chroma) to enhance context retrieval, improving response accuracy and relevance for real users.',
      'Ran prompt engineering and model evaluation experiments to validate that AI features actually worked, cutting manual QA overhead by 50% and sustaining 95% uptime.',
    ],
  },
  {
    role: 'Associate Software Engineer (Backend & API Integration)',
    company: 'KoderLabs',
    period: 'Aug 2023 – Jul 2024',
    location: 'Karachi, Pakistan',
    bullets: [
      'Engineered backend services and REST/WebSocket API integrations using NestJS (Node.js + TypeScript), improving system scalability by 2.5x and reducing latency by 25%.',
      'Built automated testing suites integrated with CI/CD workflows, reducing post-deployment incidents by 40% and accelerating release cycles.',
    ],
  },
];

export const RESUME_PROJECTS = [
  {
    name: 'Learnable.ai (AI Learning Assistant)',
    description:
      'Self-directed build of an LLM-powered multimodal assistant using GPT-4, RAG architecture, and prompt engineering to turn lecture PDFs, notes, and recordings into context-aware summaries and quizzes, plus an AI explainer-video generator that produces 3Blue1Brown- and Khan Academy-style animated explanations.',
  },
];

export const RESUME_EDUCATION: ResumeEducation[] = [
  {
    degree: 'M.S. High Integrity Systems',
    institution: 'Frankfurt University of Applied Sciences',
    period: 'Oct 2025 – Present',
    location: 'Frankfurt, Germany',
  },
  {
    degree: 'B.S. Computer Science',
    institution: 'National University of Computer and Emerging Sciences (FAST)',
    period: 'Aug 2020 – Jun 2024',
    location: 'Karachi, Pakistan',
    note: "CGPA: 3.58 / 4.0 (German Grade: 1.6) | Dean's List (5x)",
  },
];
