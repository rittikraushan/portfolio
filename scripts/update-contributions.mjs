import { readFile, writeFile, rename, unlink } from "node:fs/promises";
import { resolve } from "node:path";
import { PROFILE } from "../src/data/portfolio.ts";
import { CONTRIBUTIONS_API, SNAPSHOT_DAYS, normalizeContributions, completeYear, parseContributionSnapshot } from "../src/utils/contributionData.ts";

const username = PROFILE.githubUsername;
const output = resolve("public/contributions.json");

async function main() {
  let previous = null;
  try { previous = parseContributionSnapshot(JSON.parse(await readFile(output, "utf8")), username); }
  catch (error) { if (error.code !== "ENOENT" && !(error instanceof SyntaxError)) throw error; }

  const response = await fetch(`${CONTRIBUTIONS_API}${encodeURIComponent(username)}?y=last`, {
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Contribution API HTTP ${response.status}`);
  const data = await response.json();
  const normalized = normalizeContributions(data?.contributions);
  const contributions = normalized.slice(-SNAPSHOT_DAYS);
  if (!Array.isArray(data?.contributions) || normalized.length !== data.contributions.length || !completeYear(contributions)) {
    throw new Error("Incomplete or invalid contribution data; existing snapshot kept.");
  }
  if (previous && contributions.at(-1).date < previous.contributions.at(-1).date) {
    throw new Error("API returned older data; existing snapshot kept.");
  }
  if (previous && JSON.stringify(previous.contributions) === JSON.stringify(contributions)) {
    console.log("No contribution changes; keeping the last saved snapshot and date.");
    return;
  }

  const payload = { username, updatedAt: Date.now(), contributions };
  const temp = `${output}.${process.pid}.tmp`;
  try {
    await writeFile(temp, JSON.stringify(payload) + "\n", "utf8");
    await rename(temp, output);
  } finally {
    await unlink(temp).catch(() => {});
  }
  console.log(`Saved ${contributions.length} verified API records (${contributions[0].date} to ${contributions.at(-1).date}).`);
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
