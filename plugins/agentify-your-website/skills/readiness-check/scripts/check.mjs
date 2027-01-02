#!/usr/bin/env node
// Checks the rules of ../rules.md that can be seen from outside. Same site, same result.
// Usage: node check.mjs https://example.com [--pages 8]
// It only reads: the home page, robots.txt, the sitemap and pages linked from the home page.

const args = process.argv.slice(2);
const at = args.indexOf('--pages');
const max = at >= 0 ? Math.max(1, Math.min(30, Number(args.splice(at, 2)[1]) || 8)) : 8;
if (!args[0]) {
  console.error('Usage: node check.mjs <address> [--pages 8]');
  process.exit(2);
}
const start = new URL(/^https?:\/\//i.test(args[0]) ? args[0] : `https://${args[0]}`);

const bots = ['Googlebot', 'OAI-SearchBot', 'Claude-SearchBot'];
const clean = (text) => String(text ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);

async function get(url) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'readiness-check' } });
    const body = (await res.text()).slice(0, 2_000_000);
    return { url: res.url, status: res.status, ok: res.ok, headers: res.headers, body, type: res.headers.get('content-type') ?? '' };
  } catch (error) {
    return { url: String(url), status: 0, ok: false, error: clean(error.cause?.code ?? error.message) };
  }
}

// robots.txt as search engines read it: the group that names the bot, else "*". The longest matching rule wins.
function allowed(robots, bot, path) {
  const groups = [];
  let group = null;
  let open = false;
  for (const line of robots.split(/\r?\n/)) {
    const [, key, value] = line.replace(/#.*/, '').match(/^\s*([A-Za-z-]+)\s*:\s*(.*?)\s*$/) ?? [];
    if (!key) continue;
    if (/^user-agent$/i.test(key)) {
      if (!open) groups.push((group = { agents: [], rules: [] }));
      group.agents.push(value.toLowerCase());
      open = true;
    } else if (/^(allow|disallow)$/i.test(key) && group) {
      open = false;
      if (value) group.rules.push({ allow: /^allow$/i.test(key), value });
    } else open = false;
  }
  let mine = groups.filter((g) => g.agents.includes(bot.toLowerCase()));
  if (!mine.length) mine = groups.filter((g) => g.agents.includes('*'));
  let best = { allow: true, length: -1 };
  for (const rule of mine.flatMap((g) => g.rules)) {
    const end = rule.value.endsWith('$');
    const pattern = (end ? rule.value.slice(0, -1) : rule.value).split('*').map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*');
    if (!new RegExp(`^${pattern}${end ? '$' : ''}`).test(path)) continue;
    const length = rule.value.length;
    if (length > best.length || (length === best.length && rule.allow)) best = { allow: rule.allow, length };
  }
  return best.allow;
}

const attr = (tag, name) => {
  const found = tag.match(new RegExp(`\\s${name}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+)))?(?=[\\s/>])`, 'i'));
  return found ? (found[1] ?? found[2] ?? found[3] ?? '') : null;
};
const tags = (html, name) => html.match(new RegExp(`<${name}(?=[\\s/>])(?:"[^"]*"|'[^']*'|[^>"'])*>`, 'gi')) ?? [];

function read(res) {
  const html = res.body.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1\s*>/gi, ' ');
  const head = tags(html, 'meta');
  const meta = (name) => head.filter((tag) => (attr(tag, 'name') ?? '').toLowerCase() === name).map((tag) => attr(tag, 'content') ?? '');
  const noindex = [...meta('robots'), ...meta('googlebot'), res.headers.get('x-robots-tag') ?? ''].some((v) => /\b(noindex|none)\b/i.test(v));
  const labelled = new Set(tags(html, 'label').map((tag) => attr(tag, 'for')).filter(Boolean));
  const outside = html.replace(/<label\b[\s\S]*?<\/label\s*>/gi, ' ');
  const fields = ['input', 'select', 'textarea']
    .flatMap((name) => tags(outside, name))
    .filter((tag) => !/^(hidden|submit|button|reset|image)$/i.test(attr(tag, 'type') ?? ''))
    .filter((tag) => !attr(tag, 'aria-label') && !attr(tag, 'aria-labelledby') && !labelled.has(attr(tag, 'id')));
  const words = html.replace(/<head\b[\s\S]*?<\/head\s*>/i, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return {
    path: new URL(res.url).pathname,
    noindex,
    title: clean(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]),
    description: clean(meta('description')[0]),
    h1: tags(html, 'h1').length,
    noAlt: tags(html, 'img').filter((tag) => attr(tag, 'alt') === null && !/\balt\b/i.test(tag)).length,
    fields: fields.length,
    // Almost no text but scripts: the page is probably built in the browser.
    empty: words < 30 && /<script\b/i.test(res.body),
  };
}

const findings = [];
const add = (rule, result, seen) => findings.push({ rule, result, seen });

const home = await get(start);
if (!home.ok) {
  add('F1', 'failed', home.status ? `${start} answers ${home.status}` : `${start} could not be opened: ${home.error}`);
  for (const rule of ['F2', 'F3', 'F4', 'U1', 'U2', 'U4', 'U5', 'A2', 'A3', 'C1']) add(rule, 'not checked', 'the home page did not open');
} else {
  const origin = new URL(home.url).origin;
  add('F1', home.url.startsWith('https:') ? 'passed' : 'failed', `${home.url} answers ${home.status}`);

  const robotsRes = await get(`${origin}/robots.txt`);
  // A missing robots.txt allows everything. A server error does not tell us anything.
  const robots = robotsRes.ok && !/html/i.test(robotsRes.type) ? robotsRes.body : robotsRes.ok || (robotsRes.status >= 400 && robotsRes.status < 500) ? '' : null;

  const links = tags(home.body, 'a')
    .map((tag) => attr(tag, 'href'))
    .flatMap((href) => {
      try {
        const url = new URL(href, home.url);
        url.hash = '';
        url.search = '';
        return url.origin === origin && !/\.(pdf|jpe?g|png|gif|webp|svg|zip|mp4|xml|json)$/i.test(url.pathname) ? [url.href] : [];
      } catch {
        return [];
      }
    });
  const targets = [...new Set(links)].filter((url) => url !== home.url).slice(0, max - 1);
  const responses = [home, ...(await Promise.all(targets.map(get)))];
  const pages = [];
  const seenUrls = new Set();
  for (const res of responses) {
    if (!res.ok || !/html/i.test(res.type) || seenUrls.has(res.url) || new URL(res.url).origin !== origin) continue;
    seenUrls.add(res.url);
    pages.push(read(res));
  }

  if (!pages.length) {
    for (const rule of ['F2', 'U1', 'U2', 'U4', 'U5', 'A2', 'A3']) add(rule, 'not checked', 'no HTML page could be read');
  } else {
    const where = (list) => list.map((p) => p.path).join(', ');
    // Hidden subpages are often on purpose, such as a privacy page. Only a hidden home page fails for sure.
    const blockedPages = robots === null ? [] : pages.filter((p) => !allowed(robots, 'Googlebot', p.path));
    const hidden = pages.filter((p) => p.noindex);
    const homePath = new URL(home.url).pathname;
    const sure = [...hidden, ...blockedPages].some((p) => p.path === homePath);
    add('F2', sure ? 'failed' : hidden.length || blockedPages.length ? 'ask' : 'passed',
      [hidden.length && `noindex on ${where(hidden)}`, blockedPages.length && `robots.txt blocks ${where(blockedPages)}`].filter(Boolean).join('; ') || `${pages.length} pages open to search`);

    const empty = pages.filter((p) => p.empty);
    const readable = pages.filter((p) => !p.empty);
    const rule = (id, bad, message, good) => {
      if (bad.length) add(id, 'failed', `${message}: ${where(bad)}`);
      else if (empty.length) add(id, 'not checked', `text is built by JavaScript on ${where(empty)}`);
      else add(id, 'passed', good);
    };
    const repeated = (key) => readable.filter((p) => p[key] && readable.filter((q) => q[key] === p[key]).length > 1);
    rule('U1', [...readable.filter((p) => !p.title || /^(home|startseite|untitled)$/i.test(p.title)), ...repeated('title')], 'title missing, vague or used twice', 'every page has its own title');
    rule('U2', [...readable.filter((p) => !p.description), ...repeated('description')], 'description missing or used twice', 'every page has its own description');
    rule('U4', readable.filter((p) => p.h1 !== 1), 'not exactly one main heading', 'one main heading per page');
    // Text in the HTML is not proof that prices are there too, so the script never passes U5.
    if (empty.length) add('U5', 'failed', `almost no text without JavaScript on ${where(empty)}`);
    else add('U5', 'not checked', 'text is in the HTML; open the main pages with JavaScript off and look for content and prices');
    rule('A2', readable.filter((p) => p.fields), 'form fields without a label', 'no unlabelled field seen');
    rule('A3', readable.filter((p) => p.noAlt), 'images without alt', 'no image without alt seen');
  }

  if (robots === null) add('F3', 'not checked', `robots.txt answers ${robotsRes.status || robotsRes.error}`);
  else {
    const shut = bots.filter((bot) => !allowed(robots, bot, new URL(home.url).pathname));
    add('F3', shut.length ? 'failed' : 'passed', shut.length ? `robots.txt blocks ${shut.join(', ')}` : `${bots.join(', ')} may read the home page`);
  }

  const maps = [...(robots ?? '').matchAll(/^\s*sitemap\s*:\s*(\S+)/gim)].map((m) => m[1]);
  let map = null;
  for (const url of [...maps, `${origin}/sitemap.xml`, `${origin}/sitemap-index.xml`].slice(0, 4)) {
    const res = await get(url);
    if (res.ok && /<(urlset|sitemapindex)\b/i.test(res.body)) { map = url; break; }
  }
  add('F4', map ? 'passed' : 'failed', map ? `sitemap at ${clean(map)}` : 'no sitemap found');

  const signs = [
    ['WordPress', /\/wp-(content|includes)\//i], ['Shopify', /cdn\.shopify\.com|Shopify\.theme/i], ['Wix', /static\.wixstatic\.com|wix\.com Website Builder/i],
    ['Squarespace', /static1\.squarespace\.com|squarespace-cdn\.com/i], ['Webflow', /data-wf-(site|page)=/i], ['Jimdo', /jimdo(static|free)?\.com|jimcdn\.com/i],
  ];
  const system = signs.find(([, sign]) => sign.test(home.body))?.[0];
  add('C1', system ? 'passed' : 'not checked', system ? `looks like ${system}, please confirm` : 'no known system recognised, ask the owner');
}

for (const [rule, why] of [
  ['U3', 'read the pages and judge'], ['A1', 'read the pages and judge'], ['A4', 'run https://pagespeed.web.dev/ on the home page'],
  ['M1', 'ask the owner'], ['M2', 'ask the owner'], ['M3', 'ask the owner'], ['C2', 'ask the owner'], ['C3', 'ask the owner'], ['C4', 'ask the owner'],
]) add(rule, 'not checked', why);

console.log(JSON.stringify({ site: start.href, date: new Date().toISOString().slice(0, 10), findings }, null, 2));
