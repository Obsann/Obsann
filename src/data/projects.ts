export type Shot = { key: string; alt: string; need: string; caption?: string; ratio?: string };
export type Link = { label: string; href: string };
export type Feature = { title: string; body: string; owner?: "me" | "team" | "shared" };
export type Step = { name: string; note?: string };

export type CaseStudy = {
  notice?: string;
  overview: string[];
  problem?: string[];
  purpose?: string[];
  role: { summary: string; mine: string[]; team?: string[] };
  features?: Feature[];
  stack?: { label: string; items: string[] }[];
  diagram?: { title: string; steps: Step[]; caption: string };
  decisions?: { title: string; body: string }[];
  gallery: Shot[];
};

export type Project = {
  slug: string;
  title: string;
  name: string;
  kind: string;
  summary: string;
  role: string;
  facts: { label: string; value: string }[];
  tags: string[];
  links: Link[];
  cover: Shot;
  logo?: { key: string; alt: string };
  study: CaseStudy;
};

export const projects: Project[] = [
  {
    slug: "isms",
    name: "ISMS",
    title: "ISMS — Integrated SACCO Management System",
    kind: "Internship MVP · Guba Technology",
    summary:
      "A multi-tenant platform for Ethiopian savings and credit cooperatives: four portals over one API and one database, with every SACCO isolated inside PostgreSQL.",
    role: "Platform owner on a six-person intern team",
    facts: [
      { label: "Role", value: "Platform owner" },
      { label: "Team", value: "Six interns, one vertical each" },
      { label: "Period", value: "Aug – Sep 2026, six weeks" },
      { label: "Status", value: "Internship MVP, verified locally" },
    ],
    tags: ["NestJS", "TypeScript", "PostgreSQL", "TypeORM", "Next.js", "Chapa", "Docker"],
    links: [{ label: "Source on GitHub", href: "https://github.com/Obsann/isms-platform" }],
    cover: {
      key: "projects/isms/cover",
      alt: "ISMS welcome page explaining tenant sign-in and ledger-backed balances",
      need: "Tenant admin dashboard, full browser width (only if Guba Technology permits)",
      caption: "Public welcome page. The balance on screen is sample data, shown in full figures.",
    },
    study: {
      notice:
        "Internship MVP. The team's final report records a local Docker verification pass and states that it is not a production go-live.",
      overview: [
        "ISMS is a web platform for Ethiopian SACCOs built by six interns in six weeks. One NestJS API, one Next.js front end and one PostgreSQL database serve many SACCOs, and each SACCO is isolated from the others by the database itself.",
        "Each intern owned one vertical end to end. I owned the platform the other five were built on, and reviewed every change touching the ledger, authentication, tenant context or access control.",
      ],
      problem: [
        "SACCOs keep member books, teller cash, share capital and small loans. A shared platform has to let an operator add a new SACCO without cloning a server.",
        "The obvious multi-tenant design filters every query by tenant in application code. The first time someone forgets that filter, one SACCO sees another's members and balances.",
      ],
      purpose: [
        "Give the platform operator, SACCO managers, tellers and members separate portals over the same books; keep each SACCO's data isolated even if application code is wrong; and make sure no balance changes except through the ledger.",
      ],
      role: {
        summary: "Platform owner. Five teammates each owned a product vertical on top of my layer.",
        mine: [
          "Project scaffold and database schema, including the first row-level security policies.",
          "Login by tenant code with JWT, and a per-request transaction that sets the tenant for PostgreSQL row-level security.",
          "Double-entry ledger engine: debit and credit legs posted in one transaction, unbalanced postings rejected.",
          "Fail-closed role guard checked against the RBAC matrix, and an append-only audit log written in the same transaction as each change.",
          "Offline teller outbox: an IndexedDB queue with idempotency keys, replayed on reconnect.",
          "Chapa hosted checkout for member deposits and Chapa payouts for withdrawals, credited only after verification.",
          "Email OTP for password resets and for cash movements of 100,000 ETB or more.",
          "Member-portal fix linking a login email to its member record.",
          "Vercel and Render hosting with a deployment runbook; RLS and outbox verification scripts and the backup sidecar.",
          "Coordinated the end-to-end integration pass and led final acceptance testing.",
        ],
        team: [
          "Member management, CSV onboarding and manual ID fields (Melkamu)",
          "Teller desk, savings and shares (Jerry)",
          "Loans, guarantors, approval and disbursement (Abenezer)",
          "Super Admin and Tenant Admin consoles, documents and reports (Biruk)",
          "Member self-service portal and email notifications (Liya)",
          "Backup and disaster-recovery rehearsal (Melkamu)",
        ],
      },
      features: [
        { title: "Four portals", body: "Super Admin provisions SACCOs; Tenant Admin runs one SACCO; Teller handles the counter; Member sees balances, statements and loans.", owner: "team" },
        { title: "Tenant isolation in the database", body: "Row-level security is forced for the API's database role, so a missing filter in application code cannot leak another SACCO's rows.", owner: "me" },
        { title: "Ledger-only balances", body: "Savings, shares and loans post through one ledger service. Reports such as the trial balance read the same postings.", owner: "me" },
        { title: "Offline-capable teller desk", body: "Counter transactions queue locally when the network drops and replay without double-posting.", owner: "shared" },
        { title: "Loans with savings-based limits", body: "Eligibility is three times available savings; guarantor pledges hold the guarantor's savings.", owner: "team" },
        { title: "Chapa payments and OTP step-up", body: "Members deposit through Chapa checkout and withdraw to mobile money; large movements require an emailed code.", owner: "me" },
      ],
      stack: [
        { label: "API", items: ["NestJS", "TypeScript", "TypeORM", "Jest"] },
        { label: "Data", items: ["PostgreSQL 16", "Row-level security"] },
        { label: "Web", items: ["Next.js App Router", "Tailwind CSS", "IndexedDB"] },
        { label: "Integrations", items: ["Chapa", "Nodemailer"] },
        { label: "Operations", items: ["Docker Compose", "Vercel", "Render"] },
      ],
      diagram: {
        title: "Request path for an authenticated write",
        steps: [
          { name: "HTTP request", note: "DTO validation" },
          { name: "JwtAuthGuard", note: "identity and tenant from the token" },
          { name: "RolesGuard", note: "403 before any business logic" },
          { name: "TenantContextGuard", note: "opens a transaction and sets the tenant" },
          { name: "Controller → Service", note: "money changes go through the ledger" },
          { name: "TypeORM on the request's QueryRunner", note: "row-level security applies" },
          { name: "AuditLogInterceptor", note: "audit row in the same transaction" },
          { name: "TenantContextInterceptor", note: "commit or roll back" },
        ],
        caption: "From docs/manuals/final-report.md, section 6.2, in the ISMS repository.",
      },
      decisions: [
        {
          title: "A transaction per request, not a session variable",
          body: "Connections come from a pool, so a tenant set on the session would leak into the next request. Each authenticated request gets its own QueryRunner and transaction, and the tenant is set with a transaction-local setting.",
        },
        {
          title: "Resolving the tenant before the tenant is known",
          body: "Login needs to read the tenants table, which row-level security would block. A narrow SECURITY DEFINER function resolves the tenant code instead of a superuser query.",
        },
        {
          title: "Replays that cannot double-post",
          body: "The same reference and amount replays as an idempotent success. The same reference with a different amount returns a conflict and is held for review.",
        },
        {
          title: "Never trusting the browser for payment status",
          body: "The Chapa webhook is public but HMAC-verified. A status in the browser's return URL never credits savings.",
        },
        {
          title: "Cutting scope on purpose",
          body: "Live national-ID verification, USSD and an editable chart of accounts were recorded as out of scope so six people could finish a correct core in six weeks.",
        },
      ],
      gallery: [
        {
          key: "projects/isms/sign-in",
          alt: "ISMS sign-in asking for a SACCO tenant code, email, and password",
          need: "Sign-in screen",
          caption: "Every sign-in includes a SACCO tenant code. Super Admin uses the platform code.",
        },
      ],
    },
  },
  {
    slug: "rms",
    name: "RMS",
    title: "RMS — Kebele Resident Management System",
    kind: "Team project · Project lead",
    summary:
      "A role-based system for Kebele administrations: resident records and dependents, service requests that become staff jobs, and QR-verifiable digital IDs.",
    role: "Project lead and developer on a seven-person team",
    facts: [
      { label: "Role", value: "Project lead and developer" },
      { label: "Team", value: "Seven contributors" },
      { label: "Status", value: "Public demo" },
    ],
    tags: ["React", "Node.js", "Express", "MongoDB", "Google OAuth", "JWT"],
    links: [
      { label: "Live demo", href: "https://rms-final-ten.vercel.app/" },
      { label: "Source on GitHub", href: "https://github.com/Obsann/RMS-final" },
    ],
    cover: {
      key: "projects/rms/cover",
      alt: "RMS operations hub showing the service pipeline, digital ID system, and requests, signed in as an administrator",
      need: "Admin dashboard, full browser width",
      caption: "Services and operations hub, signed in as an administrator.",
    },
    study: {
      overview: [
        "RMS brings together work a Kebele office usually handles separately: verifying residents, tracking service requests, dispatching staff jobs and issuing digital IDs. Residents, employees and administrators each get a workspace shaped by their role.",
      ],
      problem: [
        "Identity verification, service requests, staff assignments and ID issuance tend to live in separate processes, and an ID is hard to check outside the office that issued it.",
      ],
      purpose: [
        "One system where a resident can register, add dependents and request services; staff receive the resulting jobs; and anyone can verify an issued ID by scanning its QR code.",
      ],
      role: {
        summary:
          "Project lead and developer. The README credits seven contributors; I integrated the team's work into the public repository, so its history does not separate individual credit.",
        mine: [
          "Led the team and the integration of the system into one codebase.",
          "All 33 commits in the public repository.",
        ],
      },
      features: [
        { title: "Roles and permissions", body: "Resident, employee, special employee and admin roles, plus permissions such as approving requests, managing residents and approving digital IDs." },
        { title: "Approval before access", body: "New registrations, including Google sign-ins, stay pending until an administrator approves them." },
        { title: "Digital ID with QR verification", body: "Request, admin approval, generation, and a public verification page reached by scanning the QR code." },
        { title: "Service Hub", body: "Grouped services for identity and registration, certificates, permits, and feedback and support." },
        { title: "Requests become jobs", body: "Resident requests and complaints are reviewed and converted into jobs assigned to employees by department." },
        { title: "Dependents", body: "Dependent registration scenarios such as a newborn child, a new spouse or a relocating adult, modelled on Proclamation 1370/2025." },
        { title: "Audit log", body: "Create, update and delete events are recorded against the acting user." },
        { title: "Four languages", body: "English, Amharic, Afaan Oromoo and Tigrigna through an embedded Google Translate widget." },
      ],
      stack: [
        { label: "API", items: ["Node.js", "Express 5", "Passport (Google OAuth)", "JWT", "bcrypt"] },
        { label: "Data", items: ["MongoDB", "Mongoose", "Cloudinary"] },
        { label: "Web", items: ["React 18", "Vite", "Tailwind CSS", "Radix UI"] },
        { label: "Quality", items: ["Jest", "Supertest", "In-memory MongoDB", "Helmet", "express-validator"] },
      ],
      diagram: {
        title: "Digital ID workflow",
        steps: [
          { name: "Request", note: "resident applies from their profile" },
          { name: "Admin approval", note: "requires the digital-ID approval permission" },
          { name: "Generation", note: "ID issued with a QR code" },
          { name: "Verification", note: "public page opened by scanning the code" },
        ],
        caption: "From the Key Features section of the RMS README.",
      },
      decisions: [
        { title: "Pending by default", body: "Every new account, whether local or Google, waits for an administrator, so a sign-in is never the same as being a verified resident." },
        { title: "Audit as middleware", body: "Logging sits in middleware rather than in each controller, so new routes are covered without extra code." },
        { title: "Machine translation for reach", body: "The Google Translate widget covers four languages quickly; the trade-off is that translations are machine-generated rather than reviewed." },
        { title: "Tests against a real database engine", body: "Auth, digital ID, jobs and requests are tested with Supertest against an in-memory MongoDB." },
      ],
      gallery: [
        {
          key: "projects/rms/sign-in",
          alt: "RMS sign-in with separate paths for staff and residents, including Google sign-in",
          need: "Sign-in screen",
          caption: "Staff sign in with an official email. Residents can use email or Google.",
        },
        {
          key: "projects/rms/resident-profile",
          alt: "RMS resident details for Obsan Habtamu, unit A-44, status approved, digital ID pending",
          need: "Resident profile with dependents",
          caption: "Obsan's own resident record. Status is Approved and the digital ID is still pending. This record has no dependents.",
        },
        {
          key: "projects/rms/service-hub",
          alt: "RMS resident Service Hub with identity, certificates, permits, and feedback",
          need: "Resident Service Hub",
          caption: "The resident Service Hub, signed in with the published demo resident. Categories are identity, certificates, permits, and feedback.",
        },
        {
          key: "projects/rms/digital-id",
          alt: "RMS admin digital ID queue with two issued IDs",
          need: "Issued digital ID showing the QR code",
          caption: "Admin oversight of issued digital IDs. The queue lists the ID number and status. Opening a row shows the application; the public check is a separate page.",
        },
        {
          key: "projects/rms/verify-id",
          alt: "RMS public ID verification page marked valid for Obsan Habtamu Tefera",
          need: "Public ID verification page",
          caption: "Public verification for HMK-2026-00002. The page marks the document valid and shows the name, gender, nationality, and issue and expiry dates.",
        },
      ],
    },
  },
  {
    slug: "deres",
    name: "DERES (ድረስ)",
    title: "DERES (ድረስ) — Voice-first emergency guidance",
    kind: "Hackathon prototype · STARK Hackathon 2026",
    summary:
      "A multilingual, voice-guided web app that walks an untrained bystander through the first minutes of an emergency, one published protocol step at a time.",
    role: "Platform, AI and safety lead in Team COD1",
    facts: [
      { label: "Role", value: "Platform, AI and safety" },
      { label: "Team", value: "Team COD1" },
      { label: "Event", value: "STARK Hackathon 2026, online" },
      { label: "Period", value: "9 Sep – 2 Oct 2026" },
      { label: "Status", value: "Hackathon prototype, public demo" },
    ],
    tags: ["Node.js", "Express", "MongoDB", "Socket.IO", "LLM extraction", "React"],
    links: [
      { label: "Live demo", href: "https://deres-glap.vercel.app/" },
      { label: "Source on GitHub", href: "https://github.com/Obsann/DERES" },
    ],
    cover: {
      key: "projects/deres/cover",
      alt: "DERES emergency session asking what happened, with scene choices and a call 907 button",
      need: "Live voice session on a phone or desktop",
      caption: "Opening of a live session: the bystander names the scene, by voice or by button.",
    },
    logo: { key: "projects/deres/logo", alt: "DERES logo" },
    study: {
      notice:
        "Hackathon prototype. DERES does not diagnose, prescribe or dispatch ambulances, and does not replace emergency services.",
      overview: [
        "DERES guides an untrained bystander between the start of an emergency and the arrival of responders. It runs in a phone or desktop browser, needs no account, and speaks English, Amharic or Afaan Oromoo.",
        "A language model interprets what the bystander says. Every instruction they hear comes from a published first-aid protocol, and ambulance 907 stays on every emergency screen.",
      ],
      problem: [
        "In the first minutes, the person present is usually untrained and under stress. A general chatbot is the wrong tool: it can compose plausible but unsafe medical advice.",
      ],
      purpose: [
        "Ask one question or give one action at a time, keep a structured record of what is known, and hand that record to responders through a live dashboard.",
      ],
      role: {
        summary: "I owned the platform, AI and safety side; teammates owned the responder dashboard and the emergency UX.",
        mine: [
          "Backend scaffold, database schema and the incident API.",
          "Emergency state engine and protocol engine.",
          "LLM orchestration: speech to a strict JSON extraction.",
          "AI safety validation pipeline.",
          "Voxide voice integration on the server side.",
          "Responder handoff service and invite-token security.",
          "Socket.IO incident rooms (shared with the dashboard owner).",
          "Deployment on Render and Vercel.",
        ],
        team: ["UX engineering and the responder dashboard (Melkamu)", "Emergency UX and product design (Samuel)"],
      },
      features: [
        { title: "Six protocol paths", body: "Unresponsive adult, traumatic injury, suspected stroke, choking, severe bleeding and burns. Scenes without a published protocol escalate to 907.", owner: "me" },
        { title: "Three languages, fixed text", body: "Every spoken line exists as written text in each language; nothing is machine-translated at runtime.", owner: "shared" },
        { title: "Voice with a fallback", body: "One spoken step at a time, barge-in to interrupt, and large buttons that run the same path without a microphone.", owner: "team" },
        { title: "Live responder dashboard", body: "Invite-code access, incidents by urgency, and a handoff view with facts, certainty, actions taken and location.", owner: "shared" },
      ],
      stack: [
        { label: "API", items: ["Node.js 20", "Express 5", "Socket.IO", "HMAC tokens"] },
        { label: "Data", items: ["MongoDB Atlas", "Mongoose"] },
        { label: "AI and voice", items: ["OpenAI-compatible chat completions", "Voxide / Gemini Live"] },
        { label: "Web", items: ["React 19", "Vite", "Tailwind CSS 4", "TanStack Query"] },
      ],
      diagram: {
        title: "How one spoken turn is handled",
        steps: [
          { name: "Utterance", note: "transcript from the browser" },
          { name: "LLM extraction", note: "strict JSON of facts, no instructions" },
          { name: "Schema validation" },
          { name: "State validation" },
          { name: "Protocol validation" },
          { name: "Safety rules" },
          { name: "State commands / protocol engine" },
          { name: "Protocol prompt or safe phrase", note: "the only text the bystander hears" },
        ],
        caption: "From apps/server/src/ai/README.md in the DERES repository. A failure at any stage rejects the whole turn.",
      },
      decisions: [
        { title: "The model is a language component", body: "It extracts facts into a closed set of fields. Output containing keys such as instruction or reply fails validation and the turn is discarded." },
        { title: "Staged validation with visible reasons", body: "Schema checks alone let a well-formed extraction invent an answer or hide uncertainty, so each stage refuses for its own logged reason." },
        { title: "No runtime translation", body: "Translating protocol text with a model would put unreviewed output between the protocol and the bystander. The Amharic and Afaan Oromoo text is still marked as a draft pending review." },
        { title: "Emit from persisted writes", body: "Socket.IO events fire when an incident is saved, not from HTTP handlers, so voice turns reach the dashboard without a refresh." },
      ],
      gallery: [
        {
          key: "achievements/stark-hackathon",
          alt: "STARK Official Hackathon 2026 participation certificate awarded to Obsann",
          need: "Participation certificate",
          caption: "Participation certificate for the online hackathon, 9 September to 2 October 2026.",
        },
        { key: "projects/deres/language", alt: "DERES language choice", need: "Language choice screen" },
        {
          key: "projects/deres/protocol-step",
          alt: "DERES asking whether the person is responding, with Yes, No, and Not sure",
          need: "A protocol step with the instruction card",
          caption: "Step 1 of the collapse protocol: check response. The wording is the fixed instruction. Yes, No, and Not sure are on screen because the microphone was not available.",
        },
        {
          key: "projects/deres/responder",
          alt: "DERES responder sign-in asking for an email and an invite code",
          need: "Responder sign-in",
          caption: "Responder access is an invite code, not a public account. The incident list itself is behind that code.",
        },
      ],
    },
  },
  {
    slug: "ayne",
    name: "Ayne",
    title: "Ayne — AI accessibility concept",
    kind: "Hackathon concept · First place, Cursor AI Hackathon Ethiopia",
    summary:
      "A concept for blind and visually impaired users that combines voice interaction, OCR, computer vision and reasoning.",
    role: "Team lead",
    facts: [
      { label: "Role", value: "Team lead" },
      { label: "Event", value: "Cursor AI Hackathon Ethiopia" },
      { label: "When", value: "25–26 Jul 2026, Adwa Museum, Addis Ababa" },
      { label: "Result", value: "First place" },
      { label: "Status", value: "Hackathon concept and prototype" },
    ],
    tags: ["Voice interaction", "OCR", "Computer vision", "AI reasoning"],
    links: [],
    cover: {
      key: "projects/ayne/cover",
      alt: "Ayne listening screen with a microphone button and suggested voice requests",
      need: "Prototype screen, or the team presenting Ayne",
      caption: "The prototype's listening screen.",
    },
    study: {
      notice:
        "Award-winning hackathon concept, not a production product. Its source and technical documents are not public, so this page covers only the concept, my role and the result.",
      overview: [
        "Ayne is a concept for helping blind and visually impaired people understand their surroundings and printed text through conversation. It combines voice interaction, OCR, computer vision and AI reasoning.",
        "The prototype opens on a listening screen. It suggests requests such as “What is in front of me?”, “Read this text.” and “What color is that?”, and the same actions are available by voice.",
      ],
      role: {
        summary: "Team lead.",
        mine: ["Led the team through the hackathon to a first-place result at Cursor AI Hackathon Ethiopia."],
      },
      gallery: [
        {
          key: "achievements/cursor-hackathon-ethiopia",
          alt: "First place certificate from Cursor AI Hackathon Ethiopia, presented to Obsan",
          need: "Award photo",
          caption: "First place certificate, 25–26 July 2026, Adwa Museum, Addis Ababa.",
        },
      ],
    },
  },
  {
    slug: "online-auction",
    name: "Online Auction Platform",
    title: "Online Auction Platform",
    kind: "Team project · INSA Cyber Talent Summer Camp",
    summary:
      "An auction backend for vehicles, land and equipment, with manual and proxy bids resolved inside database transactions and auctions that close on schedule.",
    role: "One of five credited authors",
    facts: [
      { label: "Team", value: "Five credited authors" },
      { label: "Programme", value: "INSA Cyber Talent Summer Camp" },
      { label: "Period", value: "2025" },
      { label: "Status", value: "Camp project, recorded demo" },
    ],
    tags: ["Node.js", "Express", "MongoDB", "JWT", "React"],
    links: [{ label: "Source on GitHub", href: "https://github.com/Obsann/Final-Online-Auction-Platform" }],
    cover: {
      key: "projects/auction/cover",
      alt: "Online Auction Platform landing page",
      need: "Auction browse page, full browser width",
      caption: "Landing page. The bidder and sales figures on it are placeholder copy, not real results.",
    },
    study: {
      overview: [
        "A platform where government agencies, businesses and individuals list assets such as vehicles, land or equipment, and verified bidders take part remotely. Bidders, sellers and administrators each have their own flow.",
        "The landing page shows figures such as bidder counts and total sales. Those are placeholder marketing copy on the page, not measured results.",
      ],
      problem: [
        "Remote auctions only work if bidders trust them: bids have to be ordered correctly under concurrency, sellers must not bid up their own items, and an auction must close when it says it will.",
      ],
      role: {
        summary:
          "One of five authors, built at INSA Cyber Talent Summer Camp. The public repository is a copy of the team's work, so it does not show who wrote which part; this page describes the backend as a whole.",
        mine: ["Co-authored the platform as part of the five-person camp team."],
      },
      features: [
        { title: "Roles and approval", body: "Bidder, seller and admin roles; listings wait for admin approval." },
        { title: "Manual and proxy bidding", body: "Bidders either bid a fixed amount or set a maximum and let the system bid for them in increments." },
        { title: "Shill-bid prevention", body: "A seller cannot bid on their own item." },
        { title: "Timed close", body: "Auctions move from scheduled to ongoing to completed; a job checks every minute and finalizes auctions past their end time." },
        { title: "Outbid email", body: "A bidder is notified by email when a proxy bid outbids them." },
        { title: "Auction Buddy chatbot", body: "A WebSocket assistant with token authentication and rate limiting." },
      ],
      stack: [
        { label: "API", items: ["Node.js", "Express", "JWT", "bcrypt", "Helmet", "express-rate-limit", "ws"] },
        { label: "Data", items: ["MongoDB", "Mongoose transactions"] },
        { label: "Web", items: ["React 18", "Vite"] },
      ],
      diagram: {
        title: "Placing a bid",
        steps: [
          { name: "Start a MongoDB transaction" },
          { name: "Find the ongoing auction", note: "reject if not ongoing" },
          { name: "Reject the seller's own bid" },
          { name: "Read the current highest bid" },
          { name: "Resolve manual or proxy bid", note: "proxy clashes settle at the lower maximum plus one increment" },
          { name: "Record the bid and update the price" },
          { name: "Commit, then send any outbid email" },
        ],
        caption: "Drawn from backend/controllers/bidController.js in the repository.",
      },
      decisions: [
        { title: "Bids inside a transaction", body: "Reading the highest bid and writing the new one happen in one session, so two bidders cannot both pass the same check." },
        { title: "Deterministic proxy clashes", body: "When two proxy bids meet, the higher maximum wins at the lower maximum plus one increment; on a tie the existing proxy keeps the lead." },
        { title: "A close job that cannot overlap", body: "The minute job skips a run if the previous one is still working, and one failed auction does not stop the others." },
        { title: "Not built yet: live bid updates", body: "New bids are not pushed to other bidders; the README lists real-time bid updates as a future enhancement." },
      ],
      gallery: [],
    },
  },
];

export const moreWork = [
  {
    name: "MedSchedule",
    summary:
      "Hospital duty scheduling: departments, staff and shifts with overlap prevention, staff domain login, email OTP verification and Google sign-in.",
    tags: ["React", "Express", "MongoDB", "JWT"],
    links: [
      { label: "Live demo", href: "https://med-schedule-alpha.vercel.app/" },
      { label: "Source", href: "https://github.com/Obsann/medSchedule" },
    ],
  },
  {
    name: "Hamle Student Information System",
    summary:
      "School information system with admin, teacher and parent portals: an Expo React Native app on an Express and MongoDB API.",
    tags: ["React Native", "Expo", "Express", "MongoDB", "TypeScript"],
    links: [{ label: "Source", href: "https://github.com/Obsann/HamleApp11" }],
  },
];
