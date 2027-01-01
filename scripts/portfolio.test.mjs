import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createPreviewServer } from './preview-production.mjs';
const routes = {'/':'Rittik Raushan','/projects':'All Projects','/experience':'All Experience','/certificates':'All Courses &amp; Certificates','/open-source':'Open Source Pull Requests'};

// A conservative check of our generated HTML, not a sanitizer for arbitrary HTML.
function unexpectedScriptTags(html) {
  const bundlePrefix = '<script type="module" crossorigin src="/assets/index-';
  const bundleSuffix = '.js">';
  const openingTags = Array.from(html.matchAll(/<script(?=[\t\n\f\r />])[^>]*>/gi), match => match[0]);
  return openingTags.filter(tag => {
    const isBundle = tag.startsWith(bundlePrefix) && tag.endsWith(bundleSuffix) &&
      /^[\w-]+$/.test(tag.slice(bundlePrefix.length, -bundleSuffix.length));
    return tag !== '<script src="/theme-init.js">' &&
      tag !== '<script id="route-jsonld" type="application/ld+json">' && !isBundle;
  });
}

test('generated script guard detects unexpected script tags regardless of case, whitespace or attributes', () => {
  const expected = [
    '<script src="/theme-init.js"></script>',
    '<script id="route-jsonld" type="application/ld+json">{}</script>',
    '<script type="module" crossorigin src="/assets/index-Abc_123.js"></script>',
  ];
  assert.deepEqual(unexpectedScriptTags(expected.join('\n')), []);
  for (const tag of [
    '<script>', '<SCRIPT>', '<ScRiPt >', '<script\n>', '<script/>',
    '<script type="module">', '<script nonce="example">',
    '<script src="/unexpected.js">',
    '<script type="application/ld+json">',
  ]) {
    assert.deepEqual(unexpectedScriptTags(expected.join('\n') + tag + '</script>'), [tag]);
  }
});
test('hero clock uses local timezone and daylight saving instead of fixed IST', async () => {
  const { formatLocalTime } = await import('../src/utils/localTime.ts');
  const previous = process.env.TZ;
  try {
    for (const [zone, date, expected] of [
      ['Asia/Kolkata', '2026-01-01T12:00:00Z', /05:30:00 PM IST/],
      ['America/New_York', '2026-01-01T12:00:00Z', /07:00:00 AM (?:GMT-5|EST)/],
      ['America/New_York', '2026-07-01T12:00:00Z', /08:00:00 AM (?:GMT-4|EDT)/],
      ['Europe/London', '2026-07-01T12:00:00Z', /01:00:00 PM (?:GMT\+1|BST)/],
    ]) {
      process.env.TZ = zone;
      const result = formatLocalTime(new Date(date));
      assert.match(result.text, expected);
      assert.equal(result.timeZone, new Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
  const html = await readFile('dist/index.html', 'utf8');
  assert.match(html, /title="Your local time"/);
  assert.match(html, /<span>Local time<\/span>/);
});
test('section scrolling eases in both directions and lands exactly on a changing destination', async () => {
  const { sectionScrollDuration, sectionScrollPosition } = await import('../src/utils/sectionScroll.ts');
  assert.equal(sectionScrollDuration(0), 340);
  assert.equal(sectionScrollDuration(-5000), 700);
  assert.equal(sectionScrollDuration(1000), 480);
  assert.equal(sectionScrollDuration(-1000), 480);
  assert.equal(sectionScrollPosition(100, 700, 0), 100);
  assert.equal(sectionScrollPosition(100, 700, 0.5), 400);
  assert.equal(sectionScrollPosition(700, 100, 0.5), 400);
  assert.equal(sectionScrollPosition(100, 750, 1), 750);
  assert.equal(sectionScrollPosition(700, 100, 2), 100);
  assert.ok(sectionScrollPosition(0, 100, 0.25) < 25);
  assert.ok(sectionScrollPosition(0, 100, 0.75) > 75);
  assert.ok(sectionScrollPosition(0, 100, 0.01) < 0.01);
  assert.ok(sectionScrollPosition(0, 100, 0.99) > 99.99);
  for (let step = 0; step < 100; step++) {
    assert.ok(sectionScrollPosition(100, 700, step / 100) <= sectionScrollPosition(100, 700, (step + 1) / 100));
    assert.ok(sectionScrollPosition(700, 100, step / 100) >= sectionScrollPosition(700, 100, (step + 1) / 100));
  }
});
test('home navigation has real anchor targets and reserves room for the final section', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  for (const id of ['experience', 'certificates', 'projects', 'github']) {
    assert.equal((html.match(new RegExp(`href="/#${id}"`, 'g')) || []).length, 2, `Missing desktop or mobile ${id} link`);
    assert.match(html, new RegExp(`<section[^>]*id="${id}"`));
  }
  assert.match(html, /<div class="home-tail"><section[^>]*id="github"/);
  const cssPath = html.match(/href="(\/assets\/[^"\s]+\.css)"/)?.[1];
  assert.ok(cssPath);
  const css = await readFile('dist' + cssPath, 'utf8');
  assert.match(css, /scroll-padding-top:\s*var\(--site-header-height\)/);
  assert.match(css, /\.home-tail\s*\{[^}]*min-height:[^}]*--site-header-height[^}]*--site-footer-height/);
  assert.doesNotMatch(css, /section\[id\]\s*\{[^}]*scroll-margin-top/);
});
test('skills and tools animate by default with a pause control', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  assert.match(html, /class="skills-marquee-left\b/);
  assert.match(html, /class="skills-marquee-right\b/);
  assert.match(html, /<button[^>]*aria-pressed="true"[^>]*>Pause motion<\/button>/);
  const cssPath = html.match(/href="(\/assets\/[^"\s]+\.css)"/)?.[1];
  assert.ok(cssPath);
  const css = await readFile('dist' + cssPath, 'utf8');
  assert.match(css, /\.skills-marquee-paused\s+\.skills-marquee-left[^}]*animation-play-state:\s*paused/);
});
test('all five routes expose complete unique static HTML, canonical and JSON-LD', async () => {
  for (const [route, heading] of Object.entries(routes)) {
    const html = await readFile(`dist${route === '/' ? '' : route}/index.html`, 'utf8');
    assert.match(html, new RegExp(`<h1[^>]*>[\\s\\S]*?${heading}[\\s\\S]*?</h1>`));
    assert.equal((html.match(/<h1\b/g)||[]).length,1);
    assert.ok(html.includes(`href="https://rittikraushan.xyz${route}"`));
    assert.equal((html.match(/type="application\/ld\+json"/g)||[]).length, 1);
    assert.deepEqual(unexpectedScriptTags(html), [], `Unexpected script tag in ${route}`);
    assert.doesNotMatch(html, /<div hidden id="S:/);
    assert.match(html, /href="\/open-source"/);
    assert.match(html, /id="main-content"/);
    const ld = JSON.parse(html.match(/<script id="route-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(ld['@graph'].filter(x => x['@type'] === 'Person').length, 1);
    assert.ok(!ld['@graph'].some(x => x['@type'] === 'FAQPage' || x.alumniOf));
  }
});
test('production preview serves route HTML, real 404 and security headers', async () => {
  const server = createPreviewServer();
  await new Promise(r => server.listen(0,'127.0.0.1',r));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const route of Object.keys(routes)) {
      const response = await fetch(base + route);
      assert.equal(response.status,200);
      const policy = Object.fromEntries(response.headers.get('content-security-policy').split(';').map(directive => {
        const [name, ...sources] = directive.trim().split(/\s+/);
        return [name, sources];
      }));
      assert.deepEqual(policy['script-src'], ["'self'", 'https://static.cloudflareinsights.com']);
      assert.deepEqual(policy['connect-src'], ["'self'", 'https://github-contributions-api.jogruber.de', 'https://cloudflareinsights.com']);
      assert.deepEqual(policy['default-src'], ["'self'"]);
      assert.deepEqual(policy['style-src'], ["'self'", "'unsafe-inline'"]);
      assert.deepEqual(policy['font-src'], ["'self'"]);
      assert.deepEqual(policy['img-src'], ["'self'", 'data:', 'https://github.com', 'https://avatars.githubusercontent.com']);
      assert.deepEqual(policy['frame-ancestors'], ["'none'"]);
      assert.deepEqual(policy['object-src'], ["'none'"]);
      assert.deepEqual(policy['base-uri'], ["'self'"]);
      assert.deepEqual(policy['form-action'], ["'self'"]);
      assert.equal(response.headers.get('x-content-type-options'),'nosniff');
      assert.equal(response.headers.get('x-frame-options'),'DENY');
      assert.equal(response.headers.get('referrer-policy'),'strict-origin-when-cross-origin');
      assert.equal(response.headers.get('permissions-policy'),'camera=(), microphone=(), geolocation=(), payment=()');
    }
    const missing = await fetch(base + '/missing-page');
    assert.equal(missing.status,404);
    assert.match(await missing.text(),/noindex, nofollow/);
    for (const path of ['/_headers','/_redirects','/_HEADERS','/%5C_headers','/AGENTS.md','/SECURITY.md','/.env','/.git/config','/package-lock.json']) {
      const response = await fetch(base + path);
      assert.equal(response.status, 404, `Private or deployment-only path is accessible: ${path}`);
    }
    const html = await readFile('dist/index.html','utf8');
    const asset = html.match(/src="(\/assets\/[^"]+\.js)"/)[1];
    const assetResponse = await fetch(base + asset);
    assert.equal(assetResponse.status,200);
    assert.match(assetResponse.headers.get('cache-control'),/immutable/);
  } finally { await new Promise(r=>server.close(r)); }
});
test('contribution data: verified response, cache, stale fallback and no fabricated records', async () => {
  const store = new Map();
  globalThis.localStorage = {getItem: k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  globalThis.window = {setTimeout,clearTimeout};
  const {fetchGitHubContributions} = await import('../src/utils/githubContributions.ts');
  const originalFetch=globalThis.fetch;
  try {
    let calls=0;
    globalThis.fetch=async()=>{calls++;return {ok:true,json:async()=>({contributions:[{date:'2026-12-30',count:2},{date:'2026-12-29',count:1},{date:'bad',count:99}]})}};
    const data=await fetchGitHubContributions('test');
    assert.deepEqual(data.contributions.map(c=>c.count),[1,2]);
    assert.equal(data.stale,false);
    assert.equal((await fetchGitHubContributions('test')).stale,false);
    assert.equal(calls,1);
    const cached=JSON.parse(store.get('gh_contributions_v1_test'));cached.updatedAt=Date.now()-7200000;store.set('gh_contributions_v1_test',JSON.stringify(cached));
    globalThis.fetch=async()=>{throw Error('offline')};
    const stale=await fetchGitHubContributions('test');assert.equal(stale.stale,true);assert.equal(stale.contributions.length,2);
    assert.equal(await fetchGitHubContributions('new-user'),null);
  } finally {globalThis.fetch=originalFetch;delete globalThis.window;delete globalThis.localStorage;}
});

test('cursor pet is discreet, desktop-only, and starts disabled', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const button = html.match(/<button[^>]*aria-label="Show cursor cat pet"[^>]*>[\s\S]*?<\/button>/)?.[0];
  assert.ok(button, 'Missing cursor pet toggle');
  assert.match(button, /aria-pressed="false"/);
  assert.match(button, /cursor-pet-toggle/);
  assert.match(button, /bg-transparent text-muted-foreground/);
  assert.doesNotMatch(button, /shadow-md|bg-primary/);
  assert.match(button, /size-11/);
  assert.doesNotMatch(button, /ring-2/);
  assert.match(button, /<svg[^>]*class="[^"]*lucide-paw-print[^"]*"/);
  const cssPath = html.match(/href="(\/assets\/[^"]+\.css)"/)?.[1];
  assert.ok(cssPath, 'Missing production stylesheet');
  const css = await readFile('dist' + cssPath, 'utf8');
  assert.match(css, /\.cursor-pet-(?:toggle|sprite)\s*,\s*\.cursor-pet-(?:toggle|sprite)\s*\{[^}]*display:\s*none/);
  assert.match(css, /@media[^{]*(?:min-width:\s*768px|width\s*>=\s*768px)[^{]*\{/);
  assert.match(css, /@media[^{}]*\(hover:\s*hover\)[^{}]*\(pointer:\s*fine\)[^{}]*\(prefers-reduced-motion:\s*no-preference\)[^{]*\{\s*\.cursor-pet-toggle\s*\{[^}]*display:\s*flex/);
});

test('GitHub chart replaces the visible date selector with keyboard navigation', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const script = html.match(/src="(\/assets\/[^"\s]+\.js)"/)?.[1];
  assert.ok(script, 'Missing production client script');
  const bundle = await readFile('dist' + script, 'utf8');
  assert.doesNotMatch(bundle, /Inspect a day|contribution-date/);
  assert.match(bundle, /Daily contribution chart\. Use Left and Right arrow keys to inspect days/);
  assert.match(bundle, /GitHub contribution graph showing/);
});

test('GitHub summary stays on one line on desktop and wraps on narrow screens', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const script = html.match(/src="(\/assets\/[^"\s]+\.js)"/)?.[1];
  assert.ok(script, 'Missing production client script');
  const bundle = await readFile('dist' + script, 'utf8');
  assert.match(bundle, /flex flex-col justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-end/);
  assert.match(bundle, /flex flex-wrap items-center gap-x-3 gap-y-2 md:flex-nowrap/);
  assert.match(bundle, /shrink-0 whitespace-nowrap font-mono text-xs text-muted-foreground/);
});

test('GitHub chart motion follows its data path, is finite and respects visibility and reduced motion', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const jsPath = html.match(/src="(\/assets\/[^"\s]+\.js)"/)?.[1];
  const cssPath = html.match(/href="(\/assets\/[^"\s]+\.css)"/)?.[1];
  assert.ok(jsPath && cssPath);
  const bundle = await readFile('dist' + jsPath, 'utf8');
  const css = await readFile('dist' + cssPath, 'utf8');
  assert.match(bundle, /github-travel-light/);
  assert.match(bundle, /github-range-transition/);
  const source = await readFile('src/components/GitHubActivity.tsx', 'utf8');
  assert.match(source, /travelPath = pts\.map/);
  assert.match(source, /pathLength=\{1000\}/);
  assert.match(source, /inView && !motion\.matches && !document\.hidden/);
  assert.match(source, /lastTravelRange\.current !== range/);
  assert.match(css, /\.github-travel-light\s*\{[^}]*display:\s*none/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{\s*\.github-travel-light\s*\{[^}]*display:\s*block/);
  assert.match(css, /\.github-travel-light path\s*\{[^}]*animation:[^}]*github-travel[^}]*2\.8s|\.github-travel-light path\s*\{[^}]*animation:[^}]*2\.8s[^}]*github-travel/);
  assert.match(css, /@keyframes github-travel\s*\{[\s\S]*?stroke-dashoffset:\s*-1000/);
  assert.match(css, /\.github-range-transition\s*\{[^}]*animation:[^}]*github-range-in/);
  for (const rule of css.matchAll(/\.github-(?:travel-light path|range-transition)\s*\{([^}]*)\}/g)) assert.doesNotMatch(rule[1], /infinite/);
});

test('licensed self-hosted fonts are valid, content-hashed and served with correct headers', async () => {
  const { createHash } = await import('node:crypto');
  const html = await readFile('dist/index.html', 'utf8');
  const cssPath = html.match(/href="(\/assets\/[^"\s]+\.css)"/)?.[1];
  assert.ok(cssPath);
  const css = await readFile('dist' + cssPath, 'utf8');
  const headers = await readFile('dist/_headers', 'utf8');
  assert.doesNotMatch(html + css + headers, /fonts\.(googleapis|gstatic)\.com/);
  assert.match(headers, /font-src 'self';/);
  assert.match(headers, /\/fonts\/files\/\*\s+Cache-Control: public, max-age=31536000, immutable/);
  const fontPaths = [...new Set([...css.matchAll(/url\(["']?(\/fonts\/files\/[^)"']+\.woff2)["']?\)/g)].map(match => match[1]))];
  assert.ok(fontPaths.length >= 4, 'Missing local font references');
  const preload = html.match(/<link[^>]*rel="preload"[^>]*href="(\/fonts\/files\/[^"\s]+\.woff2)"[^>]*>/)?.[0];
  assert.ok(preload, 'Missing critical font preload');
  assert.match(preload, /crossorigin/);
  assert.ok(fontPaths.some(path => preload.includes(path)), 'Preload must match a referenced font');
  for (const fontPath of fontPaths) {
    const data = await readFile('dist' + fontPath);
    assert.equal(data.subarray(0,4).toString(), 'wOF2');
    const hash = createHash('sha256').update(data).digest('hex').slice(0,12);
    assert.ok(fontPath.endsWith('-' + hash + '.woff2'));
  }
  for (const family of ['bricolage-grotesque','doto','instrument-serif','jetbrains-mono']) {
    assert.match(await readFile(`dist/fonts/licenses/${family}.txt`, 'utf8'), /SIL OPEN FONT LICENSE/);
  }
  const server = createPreviewServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const path of fontPaths) {
      const response = await fetch(base + path, { method: 'HEAD' });
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('content-type'), 'font/woff2');
      assert.match(response.headers.get('cache-control'), /immutable/);
    }
    const missing = await fetch(base + '/fonts/files/missing.woff2');
    assert.equal(missing.status, 404);
    assert.doesNotMatch(missing.headers.get('cache-control') ?? '', /immutable/);
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test('production assets exclude development files, source maps and common credential signatures', async () => {
  const { readdir } = await import('node:fs/promises');
  const { join } = await import('node:path');
  const forbiddenFile = /^(?:\.env(?:\..*)?|\.git|\.github|\.npmrc|AGENTS\.md|SECURITY\.md|package(?:-lock)?\.json|credentials\.json|secrets\.json)$|\.(?:map|pem|key|p12|pfx|jks|keystore)$/i;
  const credential = /-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9_]{25,}|github_pat_[A-Za-z0-9_]{25,}|(?:AKIA|ASIA)[A-Z0-9]{16}|AIza[A-Za-z0-9_-]{35}|xox[baprs]-[A-Za-z0-9-]{15,}|sk_(?:live|test)_[A-Za-z0-9]{16,}|sk-(?:proj-)?[A-Za-z0-9_-]{32,}|https?:\/\/[^\s/:"'<>]+:[^\s/@"'<>]+@/;
  async function inspect(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      assert.ok(!forbiddenFile.test(entry.name), `Unexpected private/development artifact: ${path}`);
      if (entry.isDirectory()) await inspect(path);
      else if (/\.(?:js|html|css|json|svg|txt|xml|webmanifest|md)$/i.test(entry.name)) {
        const contents = await readFile(path, 'utf8');
        // Do not put any matched sensitive values into CI logs.
        assert.ok(!credential.test(contents), `Potential credential in production artifact: ${path}`);
        assert.ok(!/\b(?:GITHUB_TOKEN|VITE_[A-Z_]*(?:SECRET|PASSWORD|PRIVATE_KEY|ACCESS_TOKEN))\b/.test(contents), `Potential private environment reference: ${path}`);
        assert.ok(!/\/\/[#@]\s*sourceMappingURL=/.test(contents), `Source map reference in ${path}`);
      }
    }
  }
  await inspect('dist');
});

test('social previews require desktop hover capability and touch users can copy email', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  assert.match(html, /class="[^"]*social-copy-email[^"]*"[^>]*aria-label="Copy email address"/);
  assert.doesNotMatch(html, /class="[^"]*social-hover-card[^"]*"/);
  const cssPath = html.match(/href="(\/assets\/[^"]+\.css)"/)[1];
  const css = await readFile('dist' + cssPath, 'utf8');
  assert.match(css, /\.social-hover-card\s*\{[^}]*display:\s*none/);
  assert.match(css, /\.social-copy-email\s*\{[^}]*display:\s*inline-flex/);
  assert.match(css, /@media[^{}]*(?:min-width:\s*768px|width\s*>=\s*768px)[^{}]*\(hover:\s*hover\)[^{}]*\(pointer:\s*fine\)[^{}]*\{\s*\.social-hover-card\s*\{[^}]*display:\s*block[^}]*\}\s*\.social-copy-email\s*\{[^}]*display:\s*none/);
});

test('portfolio facts match static content and local credential files', async () => {
  const {MERGED_PRS} = await import('../src/data/openSource.ts');
  const {CERTIFICATIONS, PROJECTS} = await import('../src/data/portfolio.ts');
  const merged = MERGED_PRS.filter(p => p.status !== 'closed-accepted').length;
  const accepted = MERGED_PRS.length - merged;
  const repos = new Set(MERGED_PRS.map(p => p.repo)).size;
  assert.equal(new Set(MERGED_PRS.map(p => p.url)).size, MERGED_PRS.length);
  const oss = await readFile('dist/open-source/index.html', 'utf8');
  assert.ok(oss.includes(merged + ' merged PRs and ' + accepted + ' fixes accepted through other pull requests across ' + repos + ' repositories'));
  for (const pr of MERGED_PRS) assert.ok(oss.includes(pr.url), 'Missing PR: ' + pr.url);
  const project = PROJECTS.find(p => p.id === 'gaanabazaar');
  assert.match(project.stack, /YouTube API.*Supabase/);
  const projects = await readFile('dist/projects/index.html', 'utf8');
  const data = JSON.parse(projects.match(/<script id="route-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(data['@graph'].find(p => p.name === project.title).applicationCategory, 'MultimediaApplication');
  for (const cert of CERTIFICATIONS) {
    for (const link of cert.links ?? []) {
      const file = await readFile('dist' + link.href);
      assert.equal(file.subarray(0,5).toString(), '%PDF-');
    }
  }
});

test('open source summary is evergreen and exposes the curated update date', async () => {
  const { OSS_SUMMARY } = await import('../src/data/openSource.ts');
  const html = await readFile('dist/open-source/index.html', 'utf8');
  assert.match(OSS_SUMMARY.lastUpdated, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(new Date(OSS_SUMMARY.lastUpdated).toISOString().slice(0, 10), OSS_SUMMARY.lastUpdated);
  const formatted = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(OSS_SUMMARY.lastUpdated));
  assert.ok(html.includes(OSS_SUMMARY.title));
  assert.ok(html.includes(OSS_SUMMARY.description));
  assert.ok(html.includes('Last updated: '));
  assert.ok(html.includes(`<time dateTime="${OSS_SUMMARY.lastUpdated}">${formatted}</time>`) ||
    html.includes(`<time datetime="${OSS_SUMMARY.lastUpdated}">${formatted}</time>`));
  assert.doesNotMatch(html, /merged PRs in December 2026|Dec 4-25, 2026: Merged and accepted changes/);
});

test('SEO metadata and llms.txt share the curated open-source counts', async () => {
  const { MERGED_PRS } = await import('../src/data/openSource.ts');
  const merged = MERGED_PRS.filter(pr => pr.status !== 'closed-accepted').length;
  const accepted = MERGED_PRS.length - merged;
  const repositories = new Set(MERGED_PRS.map(pr => pr.repo)).size;
  const home = await readFile('dist/index.html', 'utf8');
  const description = `Rittik Raushan is an open-source contributor with ${merged} merged pull requests, building Python and web tools while studying computer science (AI and ML).`;
  for (const tag of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    assert.ok(home.includes(`<meta ${tag} content="${description}"`), `Incorrect ${tag}`);
  }
  const oss = await readFile('dist/open-source/index.html', 'utf8');
  const title = `Merged Open Source Pull Requests (${merged} Merged) — Rittik Raushan`;
  assert.ok(oss.includes(`<title>${title}</title>`));
  assert.ok(oss.includes(`<meta property="og:title" content="${title}"`));
  assert.ok(oss.includes(`<meta name="twitter:title" content="${title}"`));
  const llms = await readFile('dist/llms.txt', 'utf8');
  assert.ok(llms.includes(`${merged} merged pull requests and ${accepted} fixes accepted through other pull requests across ${repositories} repositories`));
  assert.ok(llms.includes(`${merged} merged PRs and ${accepted} fixes accepted through other pull requests`));
  assert.doesNotMatch(llms, /\{\{(?:merged|accepted|repositories)\}\}/);
});

test('GitHub achievements use bundled WebP images instead of superseded PNGs', async () => {
  const { GITHUB_ACHIEVEMENTS } = await import('../src/data/openSource.ts');
  const html = await readFile('dist/open-source/index.html', 'utf8');
  for (const achievement of GITHUB_ACHIEVEMENTS) {
    assert.match(achievement.image, /^\/images\/achievements\/.+\.webp$/);
    assert.ok(html.includes(achievement.image));
    const bytes = await readFile('dist' + achievement.image);
    assert.equal(bytes.subarray(0, 4).toString(), 'RIFF');
    assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
    await assert.rejects(readFile('dist' + achievement.image.replace(/\.webp$/, '.png')), { code: 'ENOENT' });
  }
});

test('portfolio local assets resolve in generated routes and dynamic skill icons exist', async () => {
  const { SKILL_ROW_1, SKILL_ROW_2 } = await import('../src/data/portfolio.ts');
  for (const skill of [...SKILL_ROW_1, ...SKILL_ROW_2]) {
    assert.match(await readFile(`dist/icons/${skill.icon}.svg`, 'utf8'), /<svg\b/);
  }
  for (const file of ['index.html', 'experience/index.html', 'projects/index.html', 'certificates/index.html', 'open-source/index.html', '404.html']) {
    const html = await readFile(`dist/${file}`, 'utf8');
    const assets = new Set([...html.matchAll(/(?:src|href)="(\/(?:assets|images|icons|fonts|certificates)\/[^"?#]+\.[^"/?#]+|\/(?:site\.webmanifest|theme-init\.js))"/g)].map(match => match[1]));
    for (const asset of assets) assert.ok((await readFile('dist' + asset)).length > 0, `Missing asset: ${asset}`);
  }
});

test('personal portfolio is the third project on home and projects pages', async () => {
  const {PROJECTS, PROFILE} = await import('../src/data/portfolio.ts');
  const portfolio = PROJECTS[2];
  assert.equal(portfolio.id, 'personal-portfolio');
  assert.equal(portfolio.index, '03');
  assert.equal(portfolio.liveUrl, PROFILE.websiteUrl);
  const home = await readFile('dist/index.html', 'utf8');
  const projects = await readFile('dist/projects/index.html', 'utf8');
  assert.match(home, /Personal Portfolio/);
  const cards = [...projects.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/g)].map(m => m[0]);
  assert.equal(cards.length, PROJECTS.length);
  assert.match(cards[2], /Personal Portfolio/);
  assert.ok(cards[2].includes('href="' + portfolio.liveUrl + '"'));
  assert.ok(!cards[2].includes('<a href=""'));
  assert.equal(cards[2].includes('>Source<'), Boolean(portfolio.sourceUrl));
  assert.ok(cards[2].includes('Static HTML'));
  assert.ok(cards[2].includes('Tailwind CSS'));
  assert.doesNotMatch(cards[2], /Cloudflare Pages|>Cloudflare</);
  const data = JSON.parse(projects.match(/<script id="route-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const website = data['@graph'].find(p => p['@type'] === 'WebSite');
  assert.equal(website.alternateName, 'Personal Portfolio');
  assert.match(website.description, /live GitHub activity/);
  assert.match(await readFile('dist/llms.txt', 'utf8'), /Personal Portfolio/);
});

test('published contribution snapshot is a real complete year and is served with a short cache policy', async () => {
  const {parseContributionSnapshot, completeYear} = await import('../src/utils/contributionData.ts');
  const {PROFILE} = await import('../src/data/portfolio.ts');
  const raw = await readFile('public/contributions.json', 'utf8');
  const snapshot = parseContributionSnapshot(JSON.parse(raw), PROFILE.githubUsername);
  assert.ok(snapshot, 'The contribution fallback must be seeded with a valid snapshot');
  assert.equal(snapshot.contributions.length, 365);
  assert.ok(completeYear(snapshot.contributions));
  assert.equal(await readFile('dist/contributions.json', 'utf8'), raw);
  const corrupted = {...snapshot, contributions: snapshot.contributions.slice(1)};
  assert.equal(parseContributionSnapshot(corrupted, PROFILE.githubUsername), null);
  assert.equal(parseContributionSnapshot(snapshot, 'another-user'), null);
  const server = createPreviewServer();
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  try {
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/contributions.json');
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /application\/json/);
    assert.equal(response.headers.get('cache-control'), 'public, max-age=300');
    assert.deepEqual(await response.json(), JSON.parse(raw));
  } finally { await new Promise(r => server.close(r)); }
});

test('first-time visitor gets shared fallback on API failure and keeps the original date', async () => {
  const {fetchGitHubContributions} = await import('../src/utils/githubContributions.ts');
  const snapshot = JSON.parse(await readFile('public/contributions.json', 'utf8'));
  const username = snapshot.username;
  const store = new Map();
  const originalFetch = globalThis.fetch;
  globalThis.localStorage = {getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
  globalThis.window = {setTimeout,clearTimeout};
  try {
    const requests = [];
    globalThis.fetch = async (url) => {
      requests.push(url);
      return url === '/contributions.json'
        ? {ok:true, json:async()=>snapshot}
        : {ok:false, status:503};
    };
    const [main, hover] = await Promise.all([fetchGitHubContributions(username), fetchGitHubContributions(username)]);
    assert.deepEqual(main, hover);
    assert.equal(main.source, 'snapshot');
    assert.equal(main.stale, true);
    assert.equal(main.updatedAt, snapshot.updatedAt);
    assert.deepEqual(main.contributions, snapshot.contributions);
    assert.equal(requests.length, 2, 'Both graphs should share one live and one snapshot fetch');

    // If live and snapshot requests both fail later, stored snapshot data still works.
    globalThis.fetch = async () => { throw Error('offline'); };
    const offline = await fetchGitHubContributions(username);
    assert.equal(offline.source, 'snapshot');
    assert.equal(offline.updatedAt, snapshot.updatedAt);

    const key = 'gh_contributions_v1_' + username;
    store.set(key, JSON.stringify({updatedAt:snapshot.updatedAt-7200000,contributions:snapshot.contributions}));
    globalThis.fetch = async url => url === '/contributions.json' ? {ok:true,json:async()=>snapshot} : {ok:false,status:429};
    assert.equal((await fetchGitHubContributions(username)).source, 'snapshot');

    // A more recent stale browser copy is better than an older deployed file.
    const newer = Math.max(Date.now()-7200000, snapshot.updatedAt+1);
    store.set(key, JSON.stringify({updatedAt:newer,source:'snapshot',contributions:snapshot.contributions}));
    assert.equal((await fetchGitHubContributions(username)).updatedAt, newer);

    // No fake or wrong-user data when every source fails.
    store.clear();
    globalThis.fetch = async url => url === '/contributions.json' ? {ok:true,json:async()=>({...snapshot,username:'wrong-user'})} : {ok:false,status:503};
    assert.equal(await fetchGitHubContributions(username), null);

    // A valid live response recovers normally and restores the one-hour browser cache.
    globalThis.fetch = async url => {
      assert.notEqual(url,'/contributions.json');
      return {ok:true,json:async()=>({contributions:snapshot.contributions})};
    };
    assert.equal((await fetchGitHubContributions(username)).source,'live');
    assert.equal((await fetchGitHubContributions(username)).source,'cache');
  } finally {globalThis.fetch=originalFetch;delete globalThis.window;delete globalThis.localStorage;}
});


test('robots excludes Cloudflare-managed endpoints without blocking portfolio routes', async () => {
  const robots = await readFile('dist/robots.txt', 'utf8');
  assert.match(robots, /^User-agent: \*\r?\nAllow: \/\r?\nDisallow: \/cdn-cgi\/\r?\n/m);
  assert.deepEqual([...robots.matchAll(/^Disallow:\s*(\S+)/gm)].map(match => match[1]), ['/cdn-cgi/']);
  assert.match(robots, /^Sitemap: https:\/\/rittikraushan\.xyz\/sitemap\.xml\s*$/m);
});

test('footer labels distinguish dedicated pages from home section navigation', async () => {
  for (const route of Object.keys(routes)) {
    const html = await readFile(route === '/' ? 'dist/index.html' : `dist${route}/index.html`, 'utf8');
    const footer = html.match(/<nav[^>]*aria-label="More portfolio pages"[^>]*>[\s\S]*?<\/nav>/)?.[0];
    assert.ok(footer, `Missing footer navigation on ${route}`);
    for (const [path, label] of [['experience', 'All experience'], ['certificates', 'All certificates'], ['projects', 'All projects'], ['open-source', 'Open source']]) {
      assert.match(footer, new RegExp(`<a href="/${path}">${label}</a>`));
    }
  }
});

test('accordion locations keep full text contrast and rendered images have explicit alt attributes', async () => {
  const css = await readFile('src/index.css', 'utf8');
  const luminance = hex => {
    const rgb = hex.match(/../g).map(value => parseInt(value, 16) / 255);
    const linear = rgb.map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  for (const selector of [':root', '.dark']) {
    const tokens = css.slice(css.indexOf(`${selector} {`)).match(/^[^{]+\{([^}]+)\}/)?.[1];
    assert.ok(tokens, `Missing ${selector} theme`);
    const foreground = tokens.match(/--muted-foreground:\s*#([0-9a-f]{6});/i)?.[1];
    const background = tokens.match(/--card:\s*#([0-9a-f]{6});/i)?.[1];
    assert.ok(foreground && background, `Missing accordion color tokens in ${selector}`);
    const [darker, lighter] = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
    assert.ok((lighter + 0.05) / (darker + 0.05) >= 4.5, `Insufficient normal text contrast in ${selector}`);
  }
  for (const route of Object.keys(routes)) {
    const html = await readFile(route === '/' ? 'dist/index.html' : `dist${route}/index.html`, 'utf8');
    for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
      assert.match(tag, /\salt="[^"]*"/i, `Missing alt attribute in ${route}: ${tag}`);
    }
    if (['/', '/experience', '/certificates'].includes(route)) {
      assert.doesNotMatch(html, /text-muted-foreground\/75/);
      assert.match(html, /class="[^"]*tabular-nums text-muted-foreground sm:text-xs"><span>[^<]*<\/span><span>[^<]+<\/span>/);
    }
  }
});
