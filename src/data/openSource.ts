export interface HardcodedPr {
  id: string;
  repo: string;
  number: number;
  title: string;
  impact: string;
  url: string;
  date: string;
  language: string;
  status?: "merged" | "closed-accepted";
  featured?: boolean;
  additions?: number;
  deletions?: number;
  changedFiles?: number;
  note?: string;
}

export interface ContributedOrg {
  name: string;
  url: string;
  icon: string;
}

export interface MaintainerQuote {
  repo: string;
  prNumber: number;
  quote: string;
  url: string;
}

export interface AchievementBadge {
  title: string;
  subtitle: string;
  image: string;
  count?: string;
}

export const OSS_SUMMARY = {
  title: "Verified Open Source Contributions",
  description: "Merged pull requests and fixes accepted by upstream maintainers.",
  // Update this date whenever the curated contribution records are reviewed or changed.
  lastUpdated: "2027-01-01",
};

export const CONTRIBUTED_ORGS: ContributedOrg[] = [
  {
    name: "Google",
    url: "https://github.com/google",
    icon: "https://github.com/google.png?size=64",
  },
  {
    name: "OpenCV",
    url: "https://github.com/opencv",
    icon: "https://github.com/opencv.png?size=64",
  },
  {
    name: "Google Labs",
    url: "https://github.com/google-labs-code",
    icon: "https://github.com/google-labs-code.png?size=64",
  },
  {
    name: "pydantic",
    url: "https://github.com/pydantic",
    icon: "https://github.com/pydantic.png?size=64",
  },
  {
    name: "OpenSCAD",
    url: "https://github.com/openscad",
    icon: "https://github.com/openscad.png?size=64",
  },
  {
    name: "beetbox",
    url: "https://github.com/beetbox",
    icon: "https://github.com/beetbox.png?size=64",
  },
  {
    name: "LangBot",
    url: "https://github.com/langbot-app",
    icon: "https://github.com/langbot-app.png?size=64",
  },
];

export const GITHUB_ACHIEVEMENTS: AchievementBadge[] = [
  {
    title: "Pull Shark",
    subtitle: "Merged pull requests",
    image: "/images/achievements/pull-shark-bronze.webp",
    count: "×2",
  },
  {
    title: "Pair Extraordinaire",
    subtitle: "Co-authored commits",
    image: "/images/achievements/pair-extraordinaire.webp",
  },
  {
    title: "Quickdraw",
    subtitle: "Quickly closed an issue or pull request",
    image: "/images/achievements/quickdraw.webp",
  },
];

export const MAINTAINER_QUOTES: MaintainerQuote[] = [
  {
    repo: "google/benchmark",
    prNumber: 2413,
    quote: "nice cleanup. thanks.",
    url: "https://github.com/google/benchmark/pull/2413",
  },
];

// Curated merged pull requests and changes accepted through other PRs.
export const MERGED_PRS: HardcodedPr[] = [
  {
    id: "Fei-Craft/DS-Bot#4532",
    repo: "Fei-Craft/DS-Bot",
    number: 4532,
    title: "fix(cli): handle --url= and missing values in ds-bot-mcp",
    impact:
      "Fixed crashes and incorrect handling of missing values in command-line options.",
    url: "https://github.com/Fei-Craft/DS-Bot/pull/4532",
    date: "2026-12-25",
    language: "JavaScript",
    additions: 127,
    deletions: 9,
    changedFiles: 2,
  },
  {
    id: "pydantic/pydantic#14653",
    repo: "pydantic/pydantic",
    number: 14653,
    title: "Fix typos in documentation",
    impact:
      "Fixed typos in three files to make the API documentation clearer.",
    url: "https://github.com/pydantic/pydantic/pull/14653",
    date: "2026-12-25",
    language: "Python",
    featured: true,
    additions: 3,
    deletions: 3,
    changedFiles: 3,
  },
  {
    id: "udaysharmadev/Gravitas#250",
    repo: "udaysharmadev/Gravitas",
    number: 250,
    title: "fix(io): enforce explicit utf-8 encoding across active modules",
    impact:
      "Fixed file reading and writing on Windows by using UTF-8 in 24 modules.",
    url: "https://github.com/udaysharmadev/Gravitas/pull/250",
    date: "2026-12-24",
    language: "Python",
    additions: 133,
    deletions: 57,
    changedFiles: 24,
  },
  {
    id: "nishant-Tiwari24/notype#31",
    repo: "nishant-Tiwari24/notype",
    number: 31,
    title: "Prevent Typewriter mini editor from overwriting main-editor changes",
    impact:
      "Prevented the mini editor from overwriting newer changes in the main editor.",
    url: "https://github.com/nishant-Tiwari24/notype/pull/31",
    date: "2026-12-23",
    language: "Swift",
    additions: 176,
    deletions: 11,
    changedFiles: 2,
  },
  {
    id: "nishant-Tiwari24/notype#16",
    repo: "nishant-Tiwari24/notype",
    number: 16,
    title: "Fix RichEdit selection offsets and CRLF verification on Windows",
    impact:
      "Fixed incorrect text selection on Windows when files use CRLF line endings.",
    url: "https://github.com/nishant-Tiwari24/notype/pull/16",
    date: "2026-12-22",
    language: "Swift",
    additions: 168,
    deletions: 27,
    changedFiles: 5,
  },
  {
    id: "udaysharmadev/Gravitas#240",
    repo: "udaysharmadev/Gravitas",
    number: 240,
    title: "fix(scripts): support current schema in session_status",
    impact:
      "Updated the status script to work with the current session format.",
    url: "https://github.com/udaysharmadev/Gravitas/pull/240",
    date: "2026-12-22",
    language: "Python",
    additions: 2693,
    deletions: 290,
    changedFiles: 49,
  },
  {
    id: "kovidgoyal/calibre#3590",
    repo: "kovidgoyal/calibre",
    number: 3590,
    title: "Tag mapper: Use the configured separator in not_one_of and replace rules",
    impact:
      "Fixed two tag rules so they use the separator chosen by the user.",
    url: "https://github.com/kovidgoyal/calibre/pull/3590",
    date: "2026-12-22",
    language: "Python",
    featured: true,
    additions: 4,
    deletions: 2,
    changedFiles: 1,
  },
  {
    id: "nishant-Tiwari24/notype#11",
    repo: "nishant-Tiwari24/notype",
    number: 11,
    title: "Fix Windows <think> tag stripping and empty-reply handling",
    impact:
      "Fixed unwanted AI reasoning tags and handled empty replies on Windows.",
    url: "https://github.com/nishant-Tiwari24/notype/pull/11",
    date: "2026-12-22",
    language: "Swift",
    additions: 40,
    deletions: 5,
    changedFiles: 3,
  },
  {
    id: "google-labs-code/stitch-skills#156",
    repo: "google-labs-code/stitch-skills",
    number: 156,
    title: "fix(extract-static-html): require attribute boundary when inlining images",
    impact:
      "Fixed image handling so it matches complete HTML attribute names.",
    url: "https://github.com/google-labs-code/stitch-skills/pull/156",
    date: "2026-12-22",
    language: "TypeScript",
    featured: true,
    additions: 38,
    deletions: 6,
    changedFiles: 2,
  },
  {
    id: "debpalash/VoiceStudio#4893",
    repo: "debpalash/VoiceStudio",
    number: 4893,
    title: "fix(tts): match dotted abbreviations in chunked_tts sentence splitter",
    impact:
      "Fixed text-to-speech sentence breaks when text contains abbreviations with periods.",
    url: "https://github.com/debpalash/VoiceStudio/pull/4893",
    date: "2026-12-22",
    language: "Python",
    featured: true,
    additions: 61,
    deletions: 0,
    changedFiles: 2,
  },
  {
    id: "udaysharmadev/Gravitas#241",
    repo: "udaysharmadev/Gravitas",
    number: 241,
    title: "fix(guard): handle unreadable or invalid utf-8 contracts",
    impact:
      "Handled unreadable or invalid UTF-8 files without crashing.",
    url: "https://github.com/udaysharmadev/Gravitas/pull/241",
    date: "2026-12-21",
    language: "Python",
    additions: 33,
    deletions: 3,
    changedFiles: 2,
  },
  {
    id: "google/or-tools#5829",
    repo: "google/or-tools",
    number: 5829,
    title:
      "model_builder: handle duplicate pandas index labels in new_var_series and add_enforced",
    impact:
      "Fixed incorrect behavior with duplicate pandas index labels. The maintainers included the fix in #5831.",
    url: "https://github.com/google/or-tools/pull/5829",
    date: "2026-12-21",
    language: "C++",
    status: "closed-accepted",
    featured: true,
    additions: 49,
    deletions: 7,
    changedFiles: 2,
    note: "Fix included by maintainers in #5831",
  },
  {
    id: "beetbox/beets#7245",
    repo: "beetbox/beets",
    number: 7245,
    title: "fix(extension): prevent remux_mp3_in_wav from deleting .mp3 files",
    impact:
      "Prevented original MP3 files from being deleted during audio conversion.",
    url: "https://github.com/beetbox/beets/pull/7245",
    date: "2026-12-20",
    language: "Python",
    featured: true,
    additions: 31,
    deletions: 1,
    changedFiles: 4,
  },
  {
    id: "openscad/openscad#7378",
    repo: "openscad/openscad",
    number: 7378,
    title: "Color4f::getRgba(): initialize output to opaque black when invalid",
    impact:
      "Set invalid colors to solid black instead of leaving values unset.",
    url: "https://github.com/openscad/openscad/pull/7378",
    date: "2026-12-19",
    language: "C++",
    featured: true,
    additions: 89,
    deletions: 37,
    changedFiles: 6,
  },
  {
    id: "rokartur/rscode#518",
    repo: "rokartur/rscode",
    number: 518,
    title: "fix(panel): fall back to first visible panel container",
    impact:
      "Made the app use the first visible panel when the preferred one is hidden.",
    url: "https://github.com/rokartur/rscode/pull/518",
    date: "2026-12-16",
    language: "Rust",
    additions: 75,
    deletions: 7,
    changedFiles: 5,
  },
  {
    id: "langbot-app/LangBot#3667",
    repo: "langbot-app/LangBot",
    number: 3667,
    title: "fix(config): handle empty YAML config files in YAMLConfigFile.load",
    impact:
      "Made empty YAML settings files load default settings instead of causing an error.",
    url: "https://github.com/langbot-app/LangBot/pull/3667",
    date: "2026-12-16",
    language: "Python",
    featured: true,
    additions: 18,
    deletions: 1,
    changedFiles: 2,
  },
  {
    id: "tiann/iDroid#2066",
    repo: "tiann/iDroid",
    number: 2066,
    title: "kernel: validate oldp/oldlenp and buffer size in sysctl name2oid",
    impact:
      "Added checks to prevent invalid memory writes in the kernel.",
    url: "https://github.com/tiann/iDroid/pull/2066",
    date: "2026-12-15",
    language: "C++",
    additions: 185,
    deletions: 31,
    changedFiles: 4,
  },
  {
    id: "rokartur/rscode#501",
    repo: "rokartur/rscode",
    number: 501,
    title: "docs(readme): remove stray merge-conflict note",
    impact:
      "Removed leftover merge-conflict text from the project README.",
    url: "https://github.com/rokartur/rscode/pull/501",
    date: "2026-12-14",
    language: "Rust",
    additions: 0,
    deletions: 3,
    changedFiles: 1,
  },
  {
    id: "dmoliveira/scikit-learn-in-rust#33",
    repo: "dmoliveira/scikit-learn-in-rust",
    number: 33,
    title:
      "fix(python): accept random_state=None in TruncatedSVD, IterativeImputer, and tree estimators",
    impact:
      "Fixed errors when several machine learning models receive random_state=None.",
    url: "https://github.com/dmoliveira/scikit-learn-in-rust/pull/33",
    date: "2026-12-14",
    language: "Rust",
    additions: 36,
    deletions: 6,
    changedFiles: 7,
  },
  {
    id: "opencv/opencv#31462",
    repo: "opencv/opencv",
    number: 31462,
    title: "objdetect: fix Kanji length bit width for QR versions 27-40",
    impact:
      "Fixed Kanji character counts in QR codes of versions 27–40.",
    url: "https://github.com/opencv/opencv/pull/31462",
    date: "2026-12-08",
    language: "C++",
    featured: true,
    additions: 36,
    deletions: 3,
    changedFiles: 2,
  },
  {
    id: "opencv/opencv#31447",
    repo: "opencv/opencv",
    number: 31447,
    title: "objdetect: fix Kanji length bit width for QR versions 27-40",
    impact:
      "Corrected the Kanji character-count calculation for QR codes of versions 27–40.",
    url: "https://github.com/opencv/opencv/pull/31447",
    date: "2026-12-08",
    language: "C++",
    featured: true,
    additions: 36,
    deletions: 3,
    changedFiles: 2,
  },
  {
    id: "google/benchmark#2413",
    repo: "google/benchmark",
    number: 2413,
    title: "Remove deprecated argparse.FileType from compare.py",
    impact:
      "Replaced an outdated Python file-handling method with one that works in newer versions.",
    url: "https://github.com/google/benchmark/pull/2413",
    date: "2026-12-07",
    language: "C++",
    featured: true,
    additions: 156,
    deletions: 37,
    changedFiles: 3,
  },
  {
    id: "udaysharmadev/Gravitas#166",
    repo: "udaysharmadev/Gravitas",
    number: 166,
    title: "fix: scope directory exclusions to paths relative to repo root",
    impact:
      "Fixed directory exclusions so they use paths relative to the project root.",
    url: "https://github.com/udaysharmadev/Gravitas/pull/166",
    date: "2026-12-05",
    language: "Python",
    additions: 98,
    deletions: 16,
    changedFiles: 11,
  },
  {
    id: "udaysharmadev/Gravitas#135",
    repo: "udaysharmadev/Gravitas",
    number: 135,
    title:
      "fix(windows): serialize evidence ledger and anchor appends with shared file_lock",
    impact:
      "Added file locking to prevent simultaneous writes from mixing records. The maintainers included the change in #161.",
    url: "https://github.com/udaysharmadev/Gravitas/pull/135",
    date: "2026-12-04",
    language: "Python",
    status: "closed-accepted",
    additions: 272,
    deletions: 192,
    changedFiles: 6,
    note: "Change included by maintainers in #161",
  },
];

const mergedCount = MERGED_PRS.filter(pr => pr.status !== "closed-accepted").length;

export const OSS_COUNTS = {
  merged: mergedCount,
  accepted: MERGED_PRS.length - mergedCount,
  repositories: new Set(MERGED_PRS.map(pr => pr.repo)).size,
};
