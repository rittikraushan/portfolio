import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { OSS_COUNTS } from "../src/data/openSource.ts";
const dist = resolve("dist");
const { render, getRouteConfig, buildRouteJsonLd, OG_IMAGE } = await import(pathToFileURL(resolve("node_modules/.cache/portfolio-ssr/entry-server.js")).href);
const routes = ["/", "/experience", "/open-source", "/certificates", "/projects", "/404"];
const template = await readFile(resolve(dist, "index.html"), "utf8");
const esc = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
for (const route of routes) {
  const cfg = getRouteConfig(route);
  let html = template.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(cfg.title)}</title>`);
  for (const [attr, key, value] of [["name","description",cfg.description],["name","robots",cfg.robots],["property","og:title",cfg.title],["property","og:description",cfg.description],["property","og:url",cfg.canonical],["property","og:image",OG_IMAGE],["name","twitter:title",cfg.title],["name","twitter:description",cfg.description],["name","twitter:image",OG_IMAGE]]) {
    const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*\\/?>`);
    if (!re.test(html)) throw new Error(`Missing meta tag: ${key}`);
    html = html.replace(re, () => `<meta ${attr}="${key}" content="${esc(value)}" />`);
  }
  html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, () => `<link rel="canonical" href="${esc(cfg.canonical)}" />`);
  html = html.replace(/<script id="route-jsonld" type="application\/ld\+json">[\s\S]*?<\/script>/, () => `<script id="route-jsonld" type="application/ld+json">${JSON.stringify(buildRouteJsonLd(route,cfg)).replaceAll("<", "\\u003c")}</script>`);
  const content = await render(route);
  if (!content.includes("<h1")) throw new Error(`Missing complete route content: ${route}`);
  html = html.replace('<div id="root"></div>', () => `<div id="root">${content}</div>`);
  const output = route === "/404" ? resolve(dist,"404.html") : resolve(dist,route.slice(1),"index.html");
  if (route !== "/404") await mkdir(resolve(dist,route.slice(1)),{recursive:true});
  await writeFile(output,html,"utf8");
  console.log(`Rendered ${route}`);
}

// Generate crawler discovery URLs from the same list as static route generation.
await writeFile(resolve(dist, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + routes.filter(route => route !== "/404").map(route => '  <url><loc>' + esc(getRouteConfig(route).canonical) + '</loc></url>').join('\n') + '\n</urlset>\n', 'utf8');

// Keep crawler-facing contribution counts in sync with the curated PR list.
const llmsTemplate = await readFile(new URL("./llms.template.txt", import.meta.url), "utf8");
const llms = llmsTemplate.replace(/\{\{(merged|accepted|repositories)\}\}/g, (_, key) => String(OSS_COUNTS[key]));
await writeFile(resolve(dist, "llms.txt"), llms, "utf8");
