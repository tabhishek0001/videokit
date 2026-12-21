const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const pages = ['trim-video','merge-videos','convert-video','resize-video','extract-audio','remove-audio'];
const seenTitles = new Set();
const seenCanonicals = new Set();
const modes = {'trim-video':'trim','merge-videos':'merge','convert-video':'convert','resize-video':'resize','extract-audio':'extract-audio','remove-audio':'remove-audio'};
for (const slug of pages) {
  const file = path.join(root, slug, 'index.html');
  if (!fs.existsSync(file)) throw new Error('Missing page: ' + slug);
  const html = fs.readFileSync(file, 'utf8');
  const title = html.split('<title>')[1]?.split('</title>')[0];
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/i) || [])[1];
  if (!title || seenTitles.has(title)) throw new Error('Missing or duplicate title: ' + slug);
  if (!canonical || !canonical.endsWith('/' + slug + '/') || seenCanonicals.has(canonical)) throw new Error('Invalid or duplicate canonical: ' + slug);
  seenTitles.add(title); seenCanonicals.add(canonical);
  for (const token of ['<h1','application/ld+json','FAQPage','toolWorkspace','tool-page.js','id="themeToggle"','js/theme.js','name="robots" content="index,follow"']) {
    if (!html.includes(token)) throw new Error('Missing ' + token + ' in ' + slug);
  }
  if (!html.includes('data-tool="' + modes[slug] + '"')) throw new Error('Incorrect tool mode: ' + slug);
}
const home = read('index.html');
for (const token of ['rel="canonical"','name="robots" content="index,follow"','id="themeToggle"','assets/js/theme.js','assets/css/app.css']) {
  if (!home.includes(token)) throw new Error('Homepage missing ' + token);
}
for (const slug of pages) if (!home.includes('href="' + slug + '/"')) throw new Error('Homepage link missing: ' + slug);
const loader = read('assets/js/tool-page.js');
if (!loader.includes("fetch('../workspace.html'")) throw new Error('Shared editor loader path missing');
const theme = read('assets/js/theme.js');
for (const token of ['videokit-theme','localStorage.setItem','themeToggle','dark','light']) if (!theme.includes(token)) throw new Error('Theme controller missing ' + token);
const css = read('assets/css/app.css');
for (const token of ['#6658e8','Space Grotesk','DM Sans','html[data-theme=dark]','prefers-reduced-motion']) if (!css.includes(token)) throw new Error('Theme stylesheet missing ' + token);
const sitemap = read('sitemap.xml');
if ((sitemap.match(/<loc>/g) || []).length !== 7) throw new Error('Sitemap should contain homepage plus six tool pages');
console.log('VideoKit contract passed: six SEO pages, unique canonicals, editor routes, sitemap, theme toggle and light/dark styles.');
