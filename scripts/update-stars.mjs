import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const OPEN_SOURCE_TS = resolve("src/data/openSource.ts");
const OUTPUT_JSON = resolve("public/stars.json");

async function readPreviousStars() {
  try {
    const raw = await readFile(OUTPUT_JSON, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.stars === "object" ? parsed.stars : {};
  } catch {
    return {};
  }
}

async function extractUniqueRepos() {
  const source = await readFile(OPEN_SOURCE_TS, "utf8");
  const matches = source.matchAll(/repo:\s*"([^"]+\/[^"]+)"/g);
  return Array.from(new Set(Array.from(matches, (m) => m[1]))).sort();
}

async function fetchRepoStars(repo, token) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-stars-bot",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`https://api.github.com/repos/${repo}`, { headers });
  if (!res.ok) {
    throw new Error(`${repo}: HTTP ${res.status}`);
  }
  const data = await res.json();
  if (typeof data.stargazers_count !== "number") {
    throw new Error(`${repo}: missing stargazers_count`);
  }
  return data.stargazers_count;
}

async function main() {
  const token = process.env.GITHUB_TOKEN || "";
  const repos = await extractUniqueRepos();
  const prevStars = await readPreviousStars();
  const nextStars = {};

  let updatedCount = 0;
  for (const repo of repos) {
    try {
      const count = await fetchRepoStars(repo, token);
      nextStars[repo] = count;
      if (prevStars[repo] !== count) updatedCount++;
      console.log(`OK ${repo}: ${count}`);
    } catch (err) {
      console.warn(`WARN ${err.message}`);
      if (typeof prevStars[repo] === "number") {
        nextStars[repo] = prevStars[repo];
      }
    }
  }

  const unchanged =
    repos.length === Object.keys(prevStars).length &&
    repos.every((repo) => prevStars[repo] === nextStars[repo]);

  if (unchanged) {
    console.log("No star count changes; keeping existing public/stars.json.");
    return;
  }

  const payload = {
    updatedAt: new Date().toISOString().slice(0, 10),
    stars: nextStars,
  };

  await writeFile(OUTPUT_JSON, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(`Wrote public/stars.json (${updatedCount} updated, ${repos.length} total).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
