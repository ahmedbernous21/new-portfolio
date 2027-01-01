export const site = {
  name: "Ahmed Bernous",
  title: "Full-Stack and AI Engineer",
  tagline:
    "I build ERP systems, web applications and AI agents that real companies use in production.",
  availability: "Based in Algeria, open to remote work and relocation. Arabic, French and English.",
  description:
    "Ahmed Bernous is a full-stack and AI engineer. He builds ERP systems, web applications, APIs and AI agents that run in production. Open to remote work and relocation.",
  email: "bernousahmed51@gmail.com",
  linkedin: "https://www.linkedin.com/in/ahmed-bernous-08703025a",
  linkedinRecommendations:
    "https://www.linkedin.com/in/ahmed-bernous-08703025a/details/recommendations/",
  github: "https://github.com/ahmedbernous21",
  url: "https://ahmedbernous.com",
  upwork:
    "https://www.upwork.com/services/product/development-it-your-vibe-coded-app-transformed-into-a-production-ready-application-2129202994550226123",
  aiService: "https://ai.ahmedbernous.com/",
  cv: "/Ahmed_Bernous_CV.pdf",
} as const;

export const metrics = [
  { value: "4+", label: "Years building software" },
  { value: "15+", label: "Clients worked with" },
  { value: "100%", label: "Job Success on Upwork" },
] as const;

export const about = {
  headline: "I build products that hold up in production.",
  intro:
    "I'm a full-stack software engineer. I design backends and APIs, build the frontends people use, model the data underneath and connect it to the other systems a business runs on. Most of my work starts with a company that has an operational or technical problem, and ends with software their team relies on every day.",
  journey: [
    "Started in Computer Science at the University of Skikda, then joined Bricoram as one of three developers under Younes Chaoui. We scaled a marketplace to 200K+ users and 100K+ app downloads across iOS, Android, web, and PWA.",
    "That stretch covered full-stack, DevOps, performance, and shipping against real business pressure. After Bricoram I moved into freelance and contract work — owning projects from requirements to deployment.",
    "Today I work at Tangle on two things: ERP modules that turn client processes into workflows, dashboards and integrations, and Milo, the AI agent clients chat with to change their ERP in real time. Alongside that I'm building Nadhim, my own management ERP for kindergartens and private schools in Algeria, and I publish open-source tools like Islamic Feed Eradicator.",
  ],
} as const;

export const experience = [
  {
    company: "Tangle Software Inc",
    location: "Remote",
    role: "Software Engineer",
    type: "Full Time",
    period: "September 2025 – Present",
    highlights: [
      "Maintain and enhance a business workflow platform supporting ERP builds for 20+ companies.",
      "Implement ERP modules — projects, tasks, invoicing, permissions, workflows — from client processes.",
      "Work on Milo, the client-facing AI agent that changes a client's ERP in real time, and reduced its storage and CPU usage.",
      "Resolve production issues and deploy fixes to live environments.",
      "Partner with stakeholders on integrations and operational efficiency.",
    ],
    tags: ["ERP", "AI agents", "Vue.js", "TypeScript", "Firebase", "Integrations"],
  },
  {
    company: "My Language Connection",
    location: "Remote · UK",
    role: "Software Developer",
    type: "Freelance · Part Time",
    period: "July 2025 – Present",
    highlights: [
      "Maintain the Translation Management System used daily by PMs and clients.",
      "Customize Zoho CRM with automation workflows and notifications.",
      "Integrate client systems and external services with the company platform.",
      "Support users, troubleshoot issues, and ship operational improvements.",
    ],
    tags: ["Tangle", "Vue.js", "Zoho CRM", "SQL"],
  },
  {
    company: "HaulHub",
    location: "Remote · Netherlands",
    role: "Full Stack Software Engineer",
    type: "Part Time",
    period: "July 2025 – September 2025",
    highlights: [
      "Developed application features and APIs for an internal product platform.",
      "Assisted with deployments and release preparation.",
      "Collaborated with developers to deliver production-ready features.",
    ],
    tags: ["React Native", "Expo", "PostgreSQL", "APIs"],
  },
  {
    company: "Upwork",
    location: "Remote",
    role: "Freelance Full-Stack Software Engineer",
    type: "Contract",
    period: "March 2025 – Present",
    highlights: [
      "Delivered and maintained business applications for international clients.",
      "Gathered requirements directly from stakeholders.",
      "Deployed updates and provided post-deployment support.",
    ],
    tags: ["Django", "Angular", "Stripe", "Client Delivery"],
  },
  {
    company: "Bricoram",
    location: "Remote",
    role: "Full Stack Software Engineer",
    type: "Full Time",
    period: "March 2023 – August 2025",
    highlights: [
      "Developed a marketplace connecting clients with service providers.",
      "Built accounts, messaging, project posting, and order tracking.",
      "Built AI agents and chatbots that answer customers and place orders.",
      "Improved performance via database optimization and caching.",
      "Deployed updates and monitored system behavior for active users.",
    ],
    tags: [
      "Angular",
      "Django",
      "Docker",
      "GitLab CI/CD",
      "AWS",
      "Cypress",
      "Pytest",
    ],
  },
] as const;

export const education = {
  degree: "Bachelor's Degree in Computer Science",
  institution: "University of Skikda",
  location: "Skikda, Algeria",
} as const;

export const skillGroups = [
  {
    id: "ai",
    label: "AI",
    skills: [
      "AI agents",
      "RAG",
      "Tool calling",
      "Structured outputs",
      "MCP servers",
      "OpenAI API",
      "Claude API",
      "Claude Code",
      "Cursor",
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    skills: [
      "React",
      "Next.js",
      "Angular",
      "Vue.js",
      "React Native",
      "Expo",
      "TypeScript",
      "Tailwind CSS",
      "Chrome Extensions",
    ],
  },
  {
    id: "backend",
    label: "Backend",
    skills: [
      "Django",
      "Python",
      "Express",
      "REST APIs",
      "Celery",
      "WebSockets",
      "PostgreSQL",
      "MongoDB",
      "Redis",
      "Firebase",
    ],
  },
  {
    id: "devops",
    label: "Tools & DevOps",
    skills: [
      "Docker",
      "GitLab CI/CD",
      "AWS",
      "Coolify",
      "Hetzner",
      "Cypress",
      "Pytest",
      "Git",
    ],
  },
] as const;

export type ProjectLink = { label: string; href: string };

export type CaseStudy = {
  problem: string;
  built: readonly string[];
  decisions?: readonly string[];
  outcome?: string;
};

export type FeaturedProject = {
  id: string;
  title: string;
  kind: string;
  status: string;
  summary: string;
  role: string;
  scope: readonly string[];
  stack?: readonly string[];
  mark: { type: "image"; src: string; alt: string } | { type: "text"; text: string };
  /** Steps drawn in place of a screenshot. */
  flow?: readonly { title: string; body: string }[];
  shot?: { src: string; alt: string; width: number; height: number };
  links: readonly ProjectLink[];
  note?: string;
  caseStudy?: CaseStudy;
};

export const featuredProjects: readonly FeaturedProject[] = [
  {
    id: "ai-agents",
    title: "AI agents in production",
    kind: "Milo at Tangle, and customer agents at Bricoram",
    status: "Current work · AI engineering",
    summary:
      "I work on Milo, the AI agent Tangle's clients chat with to change their own ERP in real time. Before that, at Bricoram, I built agents that answer customers and place orders for them.",
    role: "Software engineer: agent features, fixes and performance",
    scope: [
      "Agents that act, not only answer",
      "Tool calling",
      "RAG",
      "Model optimization",
      "Storage and CPU usage",
    ],
    stack: ["Python", "TypeScript", "OpenAI API", "Claude API"],
    mark: { type: "text", text: "AI" },
    flow: [
      { title: "A client writes a message", body: "They describe the change they need, in their own words." },
      { title: "The agent does the work", body: "Milo turns the request into a real change in the system." },
      { title: "The ERP updates", body: "The client sees the result in real time." },
    ],
    links: [],
    note: "A drawing, not a screenshot: client data stays private.",
    caseStudy: {
      problem:
        "Small changes to an ERP usually mean a ticket and a wait. And on a busy marketplace, customers ask the same questions and need help ordering at any hour.",
      built: [
        "Milo: tasks on the client-facing agent that makes live changes to a client's ERP from a chat.",
        "Milo: lower storage and CPU usage.",
        "Bricoram: agents and chatbots that answer customers and place orders, with RAG and tool calling.",
        "Now building MCP servers, so agents can use other systems as tools.",
      ],
    },
  },
  {
    id: "nadhim",
    title: "Nadhim",
    kind: "Kindergarten & school management ERP",
    status: "My product · In active development",
    summary:
      "A web ERP for kindergartens, crèches and private schools in Algeria. It replaces the paper registers and Excel files most schools still run on with one tool for enrolment, attendance, fees, staff and parent communication, in Arabic and French.",
    role: "Founder & engineer — product, architecture and build",
    scope: [
      "Students & parents",
      "Attendance",
      "Fees, invoices & cash book",
      "Dashboards & statistics",
      "Document & invoice printing",
      "WhatsApp reminders",
      "Customisable workspace",
    ],
    stack: ["Django", "DRF", "Angular", "PostgreSQL", "Cypress"],
    mark: { type: "image", src: "/projects/nadhim.jpg", alt: "Nadhim logo" },
    shot: { src: "/projects/nadhim-site.webp", alt: "The Nadhim website, showing parents' payments for the month", width: 1389, height: 868 },
    links: [{ label: "nadhim.org", href: "https://nadhim.org" }],
    caseStudy: {
      problem:
        "Most kindergartens and small private schools in Algeria are run from notebooks and spreadsheets. Fees get chased by hand, invoices need local tax identifiers, and directors have no clear view of attendance or cash flow. Generic ERPs don't speak Arabic well and don't fit how these schools work.",
      built: [
        "Records for children, parents, classes and staff, with Excel import and export.",
        "Daily attendance, fee tracking, invoices and receipts with continuous numbering, and a cash book.",
        "Dashboards and monthly statistics for directors.",
        "Customisable print templates for documents and invoices.",
        "Parent messaging with templates and a WhatsApp send queue for reminders.",
        "A Studio where each school adds fields, lists and hides modules without code.",
      ],
      decisions: [
        "Built as a metadata-driven ERP builder: the kindergarten module set is an installable pack, not hard-coded screens, so other school types reuse the same engine.",
        "Arabic-first with full right-to-left support, French second, with language chosen per user.",
        "Browser-based, so schools don't install anything. Core flows are covered by Cypress end-to-end tests in CI.",
      ],
    },
  },
  {
    id: "islamic-feed-eradicator",
    title: "Islamic Feed Eradicator",
    kind: "Open-source Chrome extension",
    status: "Open source · MIT",
    summary:
      "Replaces the feed on YouTube, Facebook, LinkedIn and Instagram with a Qur’an verse, hadith or scholar reminder. Search, messages and playback keep working, so the site stays useful without the endless scroll.",
    role: "Sole author — design, extension engineering and release",
    scope: [
      "Feed replacement on 4 sites",
      "Bundled, sourced reminders",
      "No network calls while browsing",
    ],
    stack: ["TypeScript", "React", "Manifest V3", "Vite", "Vitest"],
    mark: {
      type: "image",
      src: "/projects/islamic-feed-eradicator.svg",
      alt: "Islamic Feed Eradicator logo",
    },
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ahmedbernous21/islamic-feed-eradicator",
      },
    ],
    caseStudy: {
      problem:
        "I wanted to break my own habit of opening a social app and scrolling without thinking. Blocking sites outright breaks the parts you actually need, like search and messages.",
      built: [
        "Content scripts that find and replace only the feed on each site, leaving navigation, search, messaging and playback intact.",
        "A reminder card with Arabic text and a short English rendering, plus settings and a toolbar badge.",
        "A build step that pulls Qur’an text from the Quran.com API and Arabic hadith from Sahih al-Bukhari and Sahih Muslim into a bundled library.",
      ],
      decisions: [
        "Reminders ship inside the extension, so nothing is fetched while you browse and no browsing data leaves the device.",
        "Minimal Chrome permissions (storage, alarms, scripting, activeTab).",
        "Suggestions and reports open a public GitHub issue, so the extension holds no tokens.",
      ],
    },
  },
  {
    id: "bricoram",
    title: "Bricoram",
    kind: "Home-services marketplace",
    status: "Production · 2023 – 2025",
    summary:
      "A marketplace connecting clients with artisans and service providers across web, PWA, iOS and Android. I was one of three developers on the team that grew it to 200K+ users and 100K+ app downloads.",
    role: "Full-stack engineer — one of three developers",
    scope: [
      "Accounts & profiles",
      "Messaging",
      "Project posting",
      "Order tracking",
      "Performance & caching",
      "App Store releases",
    ],
    stack: ["Angular", "Django", "Docker", "GitLab CI/CD", "AWS", "Cypress", "Pytest"],
    mark: { type: "text", text: "BR" },
    shot: { src: "/projects/bricoram-site.webp", alt: "The Bricoram home page", width: 1389, height: 868 },
    links: [{ label: "bricoram.com", href: "https://bricoram.com/" }],
    caseStudy: {
      problem:
        "Clients needed a reliable way to find and hire tradespeople, and providers needed a steady flow of jobs, on whatever device they had.",
      built: [
        "Core marketplace flows: accounts, messaging, project posting and order tracking.",
        "Web, PWA and mobile clients on one Django API, including iOS App Store publication.",
        "Database optimisation and caching as traffic grew.",
        "CI/CD on GitLab with Cypress and Pytest, plus monitoring after each release.",
      ],
      outcome:
        "The platform reached 200K+ users and 100K+ app downloads while a three-person team kept it running.",
    },
  },
  {
    id: "mlc-tms",
    title: "My Language Connection — TMS",
    kind: "Translation management system",
    status: "Client work · 2025 – Present",
    summary:
      "I maintain and extend the translation management system a UK language-services company runs on every day. Project managers and clients rely on it daily, so changes have to land without disrupting live work.",
    role: "Software developer — features, integrations, automation and support",
    scope: [
      "Feature work from business requirements",
      "Zoho CRM automation & notifications",
      "Client & third-party integrations",
      "Production debugging",
      "User support",
    ],
    stack: ["Tangle", "Vue.js", "Zoho CRM", "SQL"],
    mark: { type: "text", text: "TMS" },
    links: [],
  },
  {
    id: "erp-production",
    title: "ERP systems in production",
    kind: "Business workflow platform · Tangle Software",
    status: "Current role · 2025 – Present",
    summary:
      "I build and maintain ERP modules on a workflow platform used for ERP builds at 20+ companies. The work starts from how a client actually operates and ends with a feature their team uses daily. Client details are kept private.",
    role: "Software engineer — module development, integrations and production support",
    scope: [
      "Supplier dashboards & scorecards",
      "Purchasing & procurement workflows",
      "Ticketing & notifications",
      "Reporting & business metrics",
      "Workflow automation",
      "Integrations",
      "Production fixes",
    ],
    mark: { type: "text", text: "ERP" },
    links: [],
    note: "Anonymised — no client names, data or screenshots.",
  },
];

export const moreProjects = [
  {
    title: "SaaS Boiler CLI",
    description:
      "CLI that scaffolds full-stack apps from a choice of frontend, backend and database.",
    tags: ["Next.js", "Angular", "Nuxt", "Express", "Go", "Django"],
    href: null,
  },
  {
    title: "Joker Graphics Agency",
    description:
      "Agency site with an in-browser canvas editor for customising designs and placing orders.",
    tags: ["Next.js", "Fabric.js", "Django", "OpenAI"],
    href: "https://github.com/ahmedbernous21/joker_front",
  },
  {
    title: "MoneyPool",
    description:
      "Group fundraising with shared pools, invites and live contribution tracking.",
    tags: ["Angular", "Django", "Stripe", "WebSockets"],
    href: null,
  },
] as const;

export const testimonials = [
  {
    id: "glyn-keachie",
    featured: true,
    quote:
      "I had the pleasure of working with Ahmed during his time as a Junior Developer, and I highly recommend him. Ahmed consistently demonstrated strong responsiveness and a proactive attitude in his work. He quickly adapted to both low-code and no-code environments, showing impressive flexibility and problem-solving skills. His ability to understand requirements and translate them into practical solutions made him a valuable contributor to our team. He played a key role in supporting and improving internal automation processes, helping streamline workflows and increase efficiency. Ahmed approaches tasks with reliability, attention to detail, and a genuine willingness to learn and improve.",
    excerpt:
      "He played a key role in supporting and improving internal automation processes, helping streamline workflows and increase efficiency.",
    author: "Glyn Keachie",
    role: "Leadership Systems & Operational Performance",
    company: "Glyn Keachie Advisory",
    relation: "Direct manager · March 2, 2026",
    linkedinUrl:
      "https://www.linkedin.com/in/ahmed-bernous-08703025a/details/recommendations/",
    authorLinkedin: "https://www.linkedin.com/in/glyn-keachie-08187b76",
  },
  {
    id: "younes-chaoui",
    featured: false,
    quote:
      "I worked with Ahmed for 2 years, and he always showed great dedication and resilience. He faces every challenge with patience and positivity, and always finds solutions, no matter how complex. I was impressed by how fast he grew. He learns quickly, adapts easily, and made strong progress in a short time. Ahmed will be a real asset to any team.",
    excerpt:
      "He faces every challenge with patience and positivity, and always finds solutions, no matter how complex.",
    author: "Younes Chaoui",
    role: "CEO",
    company: "Bricoram",
    relation: "Tech lead & mentor · 2 years",
    linkedinUrl:
      "https://www.linkedin.com/in/ahmed-bernous-08703025a/details/recommendations/",
    authorLinkedin: null,
  },
  {
    id: "jose-muniz",
    featured: false,
    quote:
      "I highly recommend working with Ahmed for development requirements. He is available, present, effective and reliable. I've had great joy working with Ahmed, and peace knowing I'm working with someone I can trust to deliver on the requirements.",
    excerpt:
      "I've had great joy working with Ahmed, and peace knowing I'm working with someone I can trust to deliver on the requirements.",
    author: "Jose Muniz",
    role: "Director",
    company: "GrowthTech Development House",
    relation: "Client & project director",
    linkedinUrl:
      "https://www.linkedin.com/in/ahmed-bernous-08703025a/details/recommendations/",
    authorLinkedin: null,
  },
] as const;

export const services = [
  {
    id: "fullstack",
    title: "Full-Stack Web Application Development",
    description:
      "New web applications or new features, from requirements and data model to deployment. React, Angular or Vue on the front; Django behind it.",
    cta: { label: "Discuss a project", href: "#contact" },
  },
  {
    id: "backend",
    title: "Backend & API Engineering",
    description:
      "APIs, business logic, permissions and background jobs that stay understandable as the product grows.",
    cta: { label: "Discuss a project", href: "#contact" },
  },
  {
    id: "ai",
    title: "AI Application Productionization",
    description:
      "Built your app with Lovable, Bolt, Replit or Cursor? I make it secure, maintainable and ready for real users.",
    cta: { label: "See the dedicated service", href: "https://ai.ahmedbernous.com/" },
    featured: true,
  },
  {
    id: "fixes",
    title: "Bug Fixing & Performance Optimization",
    description:
      "Finding the real cause of production issues, and fixing slow pages, queries and releases that break things.",
    cta: { label: "Describe the issue", href: "#contact" },
  },
  {
    id: "data",
    title: "Database Design & Integrations",
    description:
      "PostgreSQL schemas, migrations and reporting, plus integrations with CRMs like Zoho, payments like Stripe and third-party APIs.",
    cta: { label: "Discuss a project", href: "#contact" },
  },
  {
    id: "consulting",
    title: "Technical Consulting",
    description:
      "A second opinion on architecture, a codebase review, or help planning what to build first.",
    cta: { label: "Book a call", href: "#contact" },
  },
] as const;

/** The three states of the landscape, told while it changes. */
export const story = [
  {
    title: "It starts as a drawing",
    body: "I learn how your business actually works, then map the data, the rules and the people before I write code.",
  },
  {
    title: "Then it becomes solid ground",
    body: "Database, backend, frontend and integrations, built and deployed by the same engineer you talk to.",
  },
  {
    title: "Then people move in",
    body: "The real test is daily use. A kindergarten in Azzaba, Skikda, tracks attendance and payments with Nadhim, the product I built.",
  },
] as const;

export const navLinks = [
  { href: "#work", label: "Work" },
  { href: "#recommendations", label: "Recommendations" },
  { href: "#services", label: "Services" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
] as const;
