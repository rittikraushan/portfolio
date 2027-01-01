export interface SkillItem {
  name: string;
  href: string;
  icon: string;
}

export interface AccordionEntry {
  id: string;
  title: string;
  type: string;
  logoText: string;
  logoBg: string;
  logoFg: string;
  logoImage?: string;
  logoImageClass?: string;
  dateRange: string;
  duration: string;
  location: string;
  bullets: Array<{
    prefix: string;
    highlight?: string;
    suffix?: string;
  }>;
  tags: string[];
  links?: Array<{
    label: string;
    href: string;
  }>;
}

export interface FlowNode {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  logo?: string;
  category: string;
  year: string;
  status: string;
  nodes: FlowNode[];
  bullets: string[];
  stack: string;
  sourceUrl?: string;
  liveUrl?: string;
}

export const PROFILE = {
  name: "Rittik Raushan",
  initials: "RR",
  roles: [
    "Open Source Contributor",
    "Python & AI/ML Developer",
    "B.Tech CSE (AI & ML)",
    "Full-Stack Developer",
    "Automation & Developer Tools",
  ],
  location: "Mohali, Punjab, India",
  githubUsername: "rittikraushan",
  githubUrl: "https://github.com/rittikraushan",
  linkedinUrl: "https://linkedin.com/in/rittikraushan",
  email: "rittik.raushan21@gmail.com",
  website: "rittikraushan.xyz",
  websiteUrl: "https://rittikraushan.xyz",
  quote: {
    text: "I don’t chase greatness. I study it, break its limits, and become what it could never be.",
    author: "RITTIK RAUSHAN",
  },
};

// Row 1: Only Skills (Languages, Frameworks, ML & Data Science Libraries)
export const SKILL_ROW_1: SkillItem[] = [
  { name: "Python", href: "https://www.python.org/", icon: "python" },
  { name: "C", href: "https://en.cppreference.com/w/c", icon: "c" },
  { name: "C++", href: "https://isocpp.org/", icon: "cpp" },
  { name: "JavaScript", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", icon: "js" },
  { name: "HTML", href: "https://developer.mozilla.org/en-US/docs/Web/HTML", icon: "html" },
  { name: "CSS", href: "https://developer.mozilla.org/en-US/docs/Web/CSS", icon: "css" },
  { name: "FastAPI", href: "https://fastapi.tiangolo.com/", icon: "fastapi" },
  { name: "Pydantic", href: "https://docs.pydantic.dev/", icon: "pydantic" },
  { name: "NumPy", href: "https://numpy.org/", icon: "numpy" },
  { name: "Pandas", href: "https://pandas.pydata.org/", icon: "pandas" },
  { name: "SciPy", href: "https://scipy.org/", icon: "scipy" },
  { name: "Matplotlib", href: "https://matplotlib.org/", icon: "matplotlib" },
  { name: "Seaborn", href: "https://seaborn.pydata.org/", icon: "seaborn" },
  { name: "Scikit-learn", href: "https://scikit-learn.org/", icon: "scikitlearn" },
  { name: "TensorFlow", href: "https://www.tensorflow.org/", icon: "tensorflow" },
  { name: "PyTorch", href: "https://pytorch.org/", icon: "pytorch" },
  { name: "Hugging Face", href: "https://huggingface.co/", icon: "huggingface" },
  { name: "OpenCV", href: "https://opencv.org/", icon: "opencv" },
];

// Row 2: Only Tools (DevOps, Platforms, IDEs & AI Coding Assistants)
export const SKILL_ROW_2: SkillItem[] = [
  { name: "Git", href: "https://git-scm.com/", icon: "git" },
  { name: "GitHub", href: "https://github.com/", icon: "github" },
  { name: "GitHub Actions", href: "https://github.com/features/actions", icon: "github-actions" },
  { name: "Docker", href: "https://www.docker.com/", icon: "docker" },
  { name: "Kubernetes", href: "https://kubernetes.io/", icon: "kubernetes" },
  { name: "Vercel", href: "https://vercel.com/", icon: "vercel" },
  { name: "Supabase", href: "https://supabase.com/", icon: "supabase" },
  { name: "Jupyter Notebook", href: "https://jupyter.org/", icon: "jupyter" },
  { name: "VS Code", href: "https://code.visualstudio.com/", icon: "vscode" },
  { name: "Cursor", href: "https://www.cursor.com/", icon: "cursor" },
  { name: "GitHub Copilot", href: "https://github.com/features/copilot", icon: "copilot" },
  { name: "Claude Code", href: "https://www.anthropic.com/claude-code", icon: "claude" },
  { name: "Codex", href: "https://openai.com/codex/", icon: "codex" },
  { name: "Antigravity", href: "https://antigravity.google/", icon: "antigravity" },
];

export const EXPERIENCE: AccordionEntry[] = [
  {
    id: "open-source-contributor",
    title: "Open Source Contributor",
    type: "Independent",
    logoText: "OS",
    logoBg: "#111111",
    logoFg: "#fafafa",
    logoImage: "/icons/github.svg",
    logoImageClass: "size-6 sm:size-7 invert",
    dateRange: "2026 – Present",
    duration: "Active",
    location: "Remote, Global",
    bullets: [
      {
        prefix: "Contributed ",
        highlight: "code fixes",
        suffix: " to open-source projects written in several languages.",
      },
      {
        prefix: "Found and reproduced bugs, then submitted ",
        highlight: "small, tested fixes",
        suffix: " for project maintainers to review.",
      },
      {
        prefix: "Improved ",
        highlight: "documentation, code checks, and command-line tools",
        suffix: " to make projects easier to use and maintain.",
      },
      {
        prefix: "Worked with project maintainers through ",
        highlight: "code reviews, automated tests, and bug reports",
        suffix: ".",
      },
    ],
    tags: ["Python", "C", "C++", "Git", "GitHub", "CI/CD", "Debugging", "Code Review"],
  },
  {
    id: "cgc-ai-ml",
    title: "B.Tech CSE (AI & ML)",
    type: "Student",
    logoText: "CG",
    logoBg: "#ffffff",
    logoFg: "#18181b",
    logoImage: "/images/logos/cgc.webp",
    logoImageClass: "size-full object-contain p-1",
    dateRange: "2026 – 2030 (Expected)",
    duration: "Year 1",
    location: "CGC University, Mohali",
    bullets: [
      {
        prefix: "Learning the basics of ",
        highlight: "programming, data structures, and computer systems",
        suffix: " while studying artificial intelligence and machine learning.",
      },
      {
        prefix: "Using what I learn in class to build ",
        highlight: "tools and fix bugs in open-source projects",
        suffix: ".",
      },
      {
        prefix: "Sharing my progress and what I learn on ",
        highlight: "GitHub and LinkedIn",
        suffix: ".",
      },
    ],
    tags: ["Python", "C", "C++"],
  },
];

export const CERTIFICATIONS: AccordionEntry[] = [
  {
    id: "nasscom-eda",
    title: "Exploratory Data Analysis",
    type: "Gold · 93%",
    logoText: "FS",
    logoBg: "#ffffff",
    logoFg: "#0f172a",
    logoImage: "/images/logos/nasscom.svg",
    logoImageClass: "size-7 sm:size-8 object-contain",
    dateRange: "16 Nov 2026",
    duration: "FutureSkills Prime · Nasscom",
    location: "MeitY, Govt. of India · NSQF Level 5",
    bullets: [
      {
        prefix: "Passed the ",
        highlight: "NSQF Level 5 exam with 93/100 (Gold)",
        suffix: " and scored 100% in three of five modules (M001, M004, M005).",
      },
      {
        prefix: "Completed the course on ",
        highlight: "07 Nov 2026",
        suffix: " and earned the Gold assessment certificate on 16 Nov 2026 (ID: FSP/2026/11/10523483).",
      },
      {
        prefix: "The course follows standards set by ",
        highlight: "IT-ITeS Sector Skills Council (Nasscom)",
        suffix: " and approved by the Ministry of Electronics & IT, Government of India.",
      },
    ],
    tags: ["EDA", "Python", "NumPy", "Pandas", "Data Analysis", "Nasscom", "MeitY"],
    links: [
      {
        label: "Course Certificate",
        href: "/certificates/nasscom-eda-course-completion.pdf",
      },
      {
        label: "Gold Certificate",
        href: "/certificates/nasscom-eda-gold-certificate.pdf",
      },
    ],
  },
  {
    id: "infosys-intro-data-science",
    title: "Introduction to Data Science",
    type: "Data Science",
    logoText: "IS",
    logoBg: "#007cc3",
    logoFg: "#ffffff",
    logoImage: "/images/logos/infosys.svg",
    logoImageClass: "size-8 sm:size-9 object-contain invert",
    dateRange: "08 Oct 2026",
    duration: "Infosys Springboard",
    location: "Online · Verified",
    bullets: [
      {
        prefix: "Completed the ",
        highlight: "Introduction to Data Science",
        suffix: " course awarded by Infosys Springboard.",
      },
      {
        prefix: "Learned the basics of ",
        highlight: "collecting, analyzing, and understanding data",
        suffix: ".",
      },
      {
        prefix: "Check the certificate using its QR code at ",
        highlight: "verify.onwingspan.com",
        suffix: ".",
      },
    ],
    tags: ["Data Science", "Python", "Analytics", "Infosys Springboard"],
    links: [
      {
        label: "View Certificate",
        href: "/certificates/infosys-intro-data-science.pdf",
      },
    ],
  },
  {
    id: "infosys-next-gen-tech",
    title: "Next Gen Technologies",
    type: "Emerging Tech",
    logoText: "IS",
    logoBg: "#007cc3",
    logoFg: "#ffffff",
    logoImage: "/images/logos/infosys.svg",
    logoImageClass: "size-8 sm:size-9 object-contain invert",
    dateRange: "25 Sep 2026",
    duration: "Infosys Springboard",
    location: "Online · Verified",
    bullets: [
      {
        prefix: "Completed the ",
        highlight: "Next Gen Technologies",
        suffix: " course awarded by Infosys Springboard.",
      },
      {
        prefix: "Learned about ",
        highlight: "new technologies and how companies use them",
        suffix: " as part of my AI and ML learning.",
      },
      {
        prefix: "Check the certificate using its QR code at ",
        highlight: "verify.onwingspan.com",
        suffix: ".",
      },
    ],
    tags: ["Emerging Tech", "AI / ML", "Cloud", "Infosys Springboard"],
    links: [
      {
        label: "View Certificate",
        href: "/certificates/infosys-next-gen-tech.pdf",
      },
    ],
  },
  {
    id: "jio-ai-foundation",
    title: "AI Foundation Course",
    type: "Hands-on AI",
    logoText: "JI",
    logoBg: "#0a2885",
    logoFg: "#ffffff",
    logoImage: "/images/logos/jio.svg",
    logoImageClass: "size-7 sm:size-8 object-contain invert",
    dateRange: "19 Sep 2026",
    duration: "AI Classroom · JioPC",
    location: "Designed by Jio Institute",
    bullets: [
      {
        prefix: "Covered ",
        highlight: "4 hands-on modules",
        suffix: " designed by Jio Institute — AI Basics & Prompt Engineering, Learning & Creativity, Building & Communication, and AI Project Workflows.",
      },
      {
        prefix: "Worked with ",
        highlight: "AI language models, AI agents, and tools for making images and videos",
        suffix: " using ChatGPT, Gemini, NotebookLM, Google Veo, Claude, and Suno.",
      },
      {
        prefix: "Built a prototype with AI (",
        highlight: "StudyHub AI",
        suffix: ") and earned badge ID: maPoWBJaITWS (check using the QR code).",
      },
    ],
    tags: [
      "Prompt Engineering",
      "LLMs",
      "AI Agents",
      "AI Workflows",
      "Diffusion Models",
      "ChatGPT",
      "Gemini",
      "NotebookLM",
      "Claude",
      "Google Veo",
    ],
    links: [
      {
        label: "View Badge",
        href: "/certificates/jio-ai-foundation-badge.pdf",
      },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "github-devtools",
    index: "01",
    title: "GitHub DevTools",
    logo: "/images/logos/github-devtools.webp",
    category: "GitHub Stats & Profile Cards",
    year: "2026",
    status: "Live",
    nodes: [
      { label: "SOURCE", value: "GitHub API" },
      { label: "ENGINE", value: "Next.js 16 + TS", highlight: true },
      { label: "OUTPUT", value: "Stats & SVG Cards" },
      { label: "CLIENT", value: "Live Dashboard" },
    ],
    bullets: [
      "View live GitHub stats, contribution streaks, a 365-day activity chart, language charts, and pull request status. Compare two profiles side by side.",
      "Download PNG or SVG contribution reports and add live cards to your GitHub README with 8 themes.",
      "Uses official GitHub REST and GraphQL APIs for real data, without a database.",
    ],
    stack: "Next.js · React · TypeScript · Tailwind · GitHub API",
    sourceUrl: "https://github.com/rittikraushan/github-devtools",
    liveUrl: "https://github-devtools.vercel.app",
  },
  {
    id: "gaanabazaar",
    index: "02",
    title: "GaanaBazaar",
    logo: "/images/logos/gaanabazaar.webp",
    category: "Music Streaming Web App",
    year: "2026",
    status: "Live",
    nodes: [
      { label: "LIBRARY", value: "Supabase" },
      { label: "ENGINE", value: "YouTube API", highlight: true },
      { label: "CONTROLS", value: "Seek / Shuffle" },
      { label: "UI", value: "Music Player" },
    ],
    bullets: [
      "Pick a music room that matches your mood and listen to playlists powered by YouTube.",
      "Shuffle tracks, skip songs, adjust volume, and set a sleep timer on desktop or mobile.",
      "Install the web app and enjoy themed music rooms, smooth audio fades, and playlists managed with Supabase.",
    ],
    stack: "JavaScript · HTML · CSS · YouTube API · Supabase",
    sourceUrl: "https://github.com/rittikraushan/GaanaBazaar",
    liveUrl: "https://gaanabazaar.vercel.app/",
  },
  {
    id: "personal-portfolio",
    index: "03",
    title: "Personal Portfolio",
    logo: "/images/avatar/profile.jpg",
    category: "Developer Portfolio & Personal Website",
    year: "2026",
    status: "Live",
    nodes: [
      { label: "DATA", value: "GitHub" },
      { label: "BUILD", value: "React + Vite", highlight: true },
      { label: "RENDER", value: "Static HTML" },
      { label: "OUTPUT", value: "Portfolio" },
    ],
    bullets: [
      "Responsive portfolio with light and dark themes and live GitHub activity.",
      "Built for fast loading, accessibility, and search engine visibility.",
      "Includes automated tests, security headers, and GitHub Actions workflows.",
    ],
    stack: "React · TypeScript · Vite · Tailwind CSS",
    sourceUrl: "https://github.com/rittikraushan/portfolio",
    liveUrl: PROFILE.websiteUrl,
  },
];
