import { useEffect } from "react";
import { CERTIFICATIONS, PROFILE, PROJECTS } from "../data/portfolio";
import { MERGED_PRS } from "../data/openSource";

export const BASE_URL = "https://rittikraushan.xyz";
export const OG_IMAGE = `${BASE_URL}/images/og-image.png`;

export interface RouteSeoConfig {
  title: string;
  description: string;
  canonical: string;
  robots: string;
  breadcrumbName?: string;
}

const mergedCount = MERGED_PRS.filter(p => p.status !== "closed-accepted").length;
const acceptedCount = MERGED_PRS.length - mergedCount;
const repoCount = new Set(MERGED_PRS.map(p => p.repo)).size;
export function getRouteConfig(cleanPath: string): RouteSeoConfig {
  switch (cleanPath) {
    case "/":
      return {
        title: "Rittik Raushan — Python & AI/ML Developer · Open Source Contributor",
        description:
          `Rittik Raushan is an open-source contributor with ${mergedCount} merged pull requests, building Python and web tools while studying computer science (AI and ML).`,
        canonical: `${BASE_URL}/`,
        robots: "index, follow, max-image-preview:large",
      };
    case "/experience":
      return {
        title: "Experience & Education — Rittik Raushan",
        description:
          "Open-source contributor working on projects in several languages and B.Tech CSE (AI & ML) student at CGC University, Mohali (2026–2030 Expected).",
        canonical: `${BASE_URL}/experience`,
        robots: "index, follow, max-image-preview:large",
        breadcrumbName: "Experience",
      };
    case "/open-source":
      return {
        title: "Merged Open Source Pull Requests (22 Merged) — Rittik Raushan",
        description:
          `${mergedCount} merged PRs and ${acceptedCount} fixes accepted through other pull requests across ${repoCount} repositories including OpenCV, Pydantic, calibre, OpenSCAD, Google Benchmark, OR-Tools, LangBot, and beets.`,
        canonical: `${BASE_URL}/open-source`,
        robots: "index, follow, max-image-preview:large",
        breadcrumbName: "Open Source PRs",
      };
    case "/certificates":
      return {
        title: "Courses & Verified Certificates — Rittik Raushan",
        description:
          "Certificates including Nasscom FutureSkills Prime Exploratory Data Analysis (Gold, 93%), Infosys Springboard Data Science & Next Gen Tech, and Jio Institute AI Foundation.",
        canonical: `${BASE_URL}/certificates`,
        robots: "index, follow, max-image-preview:large",
        breadcrumbName: "Certificates",
      };
    case "/projects":
      return {
        title: "Projects - Rittik Raushan",
        description:
          "Explore GitHub DevTools, GaanaBazaar, and Rittik Raushan's personal portfolio, built with modern web technologies.",
        canonical: `${BASE_URL}/projects`,
        robots: "index, follow, max-image-preview:large",
        breadcrumbName: "Projects",
      };
    default:
      return {
        title: "404 Page Not Found — Rittik Raushan",
        description: "The requested page could not be found on Rittik Raushan's portfolio.",
        canonical: `${BASE_URL}${cleanPath}`,
        robots: "noindex, nofollow",
      };
  }
}

export function buildRouteJsonLd(cleanPath: string, cfg: RouteSeoConfig) {
  const personId = `${BASE_URL}/#person`;
  const websiteId = `${BASE_URL}/#website`;

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "Person",
      "@id": personId,
      name: PROFILE.name,
      url: `${BASE_URL}/`,
      image: `${BASE_URL}/images/avatar/profile.jpg`,
      email: `mailto:${PROFILE.email}`,
      jobTitle: "Open Source Contributor & Python / AI-ML Developer",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Mohali",
        addressRegion: "Punjab",
        addressCountry: "IN",
      },
      description: "B.Tech CSE (AI & ML) student at CGC University, Mohali",
      sameAs: [PROFILE.githubUrl, PROFILE.linkedinUrl],
      knowsAbout: [
        "Python",
        "C++",
        "C",
        "JavaScript",
        "TypeScript",
        "Artificial Intelligence",
        "Machine Learning",
        "Open Source Software",
        "FastAPI",
        "PyTorch",
        "TensorFlow",
        "OpenCV",
        "Docker",
        "Kubernetes",
      ],
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: `${BASE_URL}/`,
      name: PROFILE.name,
      alternateName: "Personal Portfolio",
      description: PROJECTS.find(p => p.id === "personal-portfolio")?.bullets.map(b => b.replace(/^-\s*/, "")).join(" "),
      publisher: { "@id": personId },
      inLanguage: "en",
    },
  ];

  if (cfg.robots.startsWith("index")) {
    graph.push({
      "@type": "WebPage",
      "@id": `${cfg.canonical}#webpage`,
      url: cfg.canonical,
      name: cfg.title,
      description: cfg.description,
      isPartOf: { "@id": websiteId },
      about: { "@id": personId },
      inLanguage: "en",
    });

    if (cfg.breadcrumbName) {
      graph.push({
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${BASE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: cfg.breadcrumbName,
            item: cfg.canonical,
          },
        ],
      });
    }
  }

  if (cleanPath === "/" || cleanPath === "/projects") {
    for (const p of PROJECTS) {
      // The portfolio is already represented by the WebSite entry above.
      if (p.id === "personal-portfolio") continue;
      graph.push({
        "@type": "SoftwareApplication",
        name: p.title,
        description: p.bullets.map((b) => b.replace(/^—\s*/, "")).join(" "),
        applicationCategory: p.id === "gaanabazaar" ? "MultimediaApplication" : "DeveloperApplication",
        operatingSystem: "Web",
        url: p.liveUrl || p.sourceUrl,
        sameAs: p.sourceUrl,
        author: { "@id": personId },
      });
    }
  }

  if (cleanPath === "/certificates") {
    graph.push({
      "@type": "ItemList",
      name: "Courses & Certifications",
      itemListElement: CERTIFICATIONS.map((c, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "EducationalOccupationalCredential",
          name: c.title,
          credentialCategory: c.type,
          recognizedBy: {
            "@type": "Organization",
            name: c.duration,
          },
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function useRouteSeo(cleanPath: string) {
  useEffect(() => {
    const cfg = getRouteConfig(cleanPath);
    document.title = cfg.title;

    setMeta("name", "description", cfg.description);
    setMeta("name", "robots", cfg.robots);
    setMeta("property", "og:title", cfg.title);
    setMeta("property", "og:description", cfg.description);
    setMeta("property", "og:url", cfg.canonical);
    setMeta("property", "og:image", OG_IMAGE);
    setMeta("name", "twitter:title", cfg.title);
    setMeta("name", "twitter:description", cfg.description);
    setMeta("name", "twitter:image", OG_IMAGE);

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute("href", cfg.canonical);

    const scriptId = "route-jsonld";
    let ldEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!ldEl) {
      ldEl = document.createElement("script");
      ldEl.id = scriptId;
      ldEl.type = "application/ld+json";
      document.head.appendChild(ldEl);
    }
    ldEl.textContent = JSON.stringify(buildRouteJsonLd(cleanPath, cfg));
  }, [cleanPath]);
}
