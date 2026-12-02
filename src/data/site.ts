export const person = {
  name: "Obsan Habtamu",
  role: "Backend-Focused Software Engineer",
  message: "Software Engineer building AI-powered products, enterprise systems, and modern web applications.",
  email: "obsanhabtamu0@gmail.com",
  github: "https://github.com/Obsann",
  linkedin: "https://www.linkedin.com/in/obsan-habtamu/",
};

export const nav = [
  { label: "Work", href: "/#work" },
  { label: "Experience", href: "/#experience" },
  { label: "Expertise", href: "/#expertise" },
  { label: "Credentials", href: "/#credentials" },
];

export type Experience = {
  org: string;
  role: string;
  period?: string;
  points: string[];
  link?: { label: string; href: string };
  photo?: { key: string; alt: string; need: string };
};

export const experience: Experience[] = [
  {
    org: "Guba Technology",
    role: "Intern, ISMS platform team",
    period: "Aug – Sep 2026",
    points: [
      "Owned the platform layer of a multi-tenant SACCO system: authentication, tenant isolation with PostgreSQL row-level security, role-based access, audit logging and the double-entry ledger.",
      "Integrated Chapa for member deposits and withdrawals, added email OTP for password resets and high-value cash movements, and fixed member-portal login linking.",
      "Set up hosting on Vercel and Render, coordinated the end-to-end integration pass and led final acceptance testing.",
    ],
    link: { label: "ISMS case study", href: "/work/isms/" },
  },
  {
    org: "STARK Hackathon 2026",
    role: "Team COD1 · Platform, AI and safety",
    period: "9 Sep – 2 Oct 2026",
    points: [
      "Built the backend, protocol engine and AI safety pipeline for DERES, a voice-first emergency guidance prototype in English, Amharic and Afaan Oromoo.",
    ],
    link: { label: "DERES case study", href: "/work/deres/" },
    photo: {
      key: "achievements/stark-hackathon",
      alt: "STARK Official Hackathon 2026 participation certificate awarded to Obsann",
      need: "Team COD1 photo or participation certificate from STARK Hackathon 2026",
    },
  },
  {
    org: "Cursor AI Hackathon Ethiopia",
    role: "Team lead · First place",
    period: "25–26 Jul 2026",
    points: [
      "Led the team behind Ayne, an AI accessibility concept for blind and visually impaired users. The hackathon awarded first place; it ran for a day and a half at the Adwa Museum in Addis Ababa.",
    ],
    link: { label: "Ayne case study", href: "/work/ayne/" },
    photo: {
      key: "achievements/cursor-hackathon-ethiopia",
      alt: "First place certificate from Cursor AI Hackathon Ethiopia, presented to Obsan",
      need: "Award or team photo from Cursor AI Hackathon Ethiopia",
    },
  },
  {
    org: "Cursor AI Hackathon Jimma",
    role: "Selected mentor",
    points: ["Selected to mentor participating teams."],
  },
  {
    org: "SPEC-JIT",
    role: "Development mentor",
    points: ["Mentor students on software development."],
    photo: {
      key: "achievements/spec-jit",
      alt: "Obsan Habtamu mentoring a class of students",
      need: "Photo from a SPEC-JIT mentoring session",
    },
  },
];

export type ExpertiseGroup = { label: string; items: string[]; usedIn: string };

export const expertise: ExpertiseGroup[] = [
  {
    label: "Backend",
    items: ["JavaScript", "TypeScript", "Node.js", "Express.js", "NestJS", "REST APIs"],
    usedIn: "RMS, ISMS, DERES, Online Auction, MedSchedule",
  },
  {
    label: "Databases",
    items: ["MongoDB / Mongoose", "PostgreSQL", "MySQL"],
    usedIn: "PostgreSQL with row-level security on ISMS; MongoDB on RMS, DERES and Auction",
  },
  {
    label: "Application engineering",
    items: ["Authentication (JWT, Google OAuth, email OTP)", "Role-based authorization", "Payment integration (Chapa)", "WebSockets (Socket.IO, ws)", "Audit logging", "Business workflows"],
    usedIn: "ISMS, RMS, DERES, Online Auction",
  },
  {
    label: "AI features",
    items: ["LLM structured extraction", "Output validation pipelines", "Voice interfaces"],
    usedIn: "DERES",
  },
  {
    label: "Frontend",
    items: ["React", "Next.js", "React Native (Expo)"],
    usedIn: "RMS, ISMS, DERES, Hamle SIS",
  },
  {
    label: "Tools and infrastructure",
    items: ["Git", "GitHub", "Docker", "Postman", "Cloudinary", "Vercel", "Render"],
    usedIn: "Across projects",
  },
];

export const education = {
  school: "Jimma University",
  degree: "BSc in Information Technology",
  period: "2023 – 2027 (expected)",
};

export const certificates = [
  { name: "5 Million Ethiopian Coders — Programming Fundamentals", key: "certificates/5m-ethiopian-coders" },
  { name: "MongoDB Overview: Core Concepts and Architecture", key: "certificates/mongodb-overview" },
  { name: "HackerRank Node.js Intermediate", key: "certificates/hackerrank-nodejs" },
];
