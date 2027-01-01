import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('snapshot workflows retain their schedules and share a non-canceling branch queue', async () => {
  const workflows = [
    ['update-stars.yml', '15 0 */2 * *', 'public/stars.json'],
    ['update-contributions.yml', '45 0 * * *', 'public/contributions.json'],
  ];

  for (const [filename, schedule, snapshot] of workflows) {
    const source = await readFile(`.github/workflows/${filename}`, 'utf8');
    assert.ok(source.includes(`cron: "${schedule}"`), filename);
    assert.match(source, /workflow_dispatch:/);
    assert.match(source, /concurrency:\s+group: update-snapshots-\$\{\{ github\.ref \}\}\s+cancel-in-progress: false\s+queue: max/);
    assert.ok(source.includes(`git add ${snapshot}\n`) || source.includes(`git add ${snapshot}\r\n`), filename);
    assert.ok(source.includes(`git diff --cached --quiet -- ${snapshot}`), filename);
    assert.match(source, /for attempt in 1 2 3; do\s+git pull --rebase origin "\$GITHUB_REF_NAME" \|\| exit 1\s+if git push origin "HEAD:\$GITHUB_REF_NAME"; then exit 0; fi/);
    assert.doesNotMatch(source, /git push[^\r\n]*(?:--force|-f\b)/);
  }
});
