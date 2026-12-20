const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const pages = ['trim-video','merge-videos','convert-video','resize-video','extract-audio','remove-audio'];
const seenTitles = new Set();
const modes = {'trim-video':'trim','merge-videos':'merge','convert-video':'convert','resize-video':'resize','extract-audio':'extract-audio','remove-audio':'remove-audio'};
for (const slug of pages) {
  const file = path.join(root, slug, 'index.html');
  if (!fs.existsSync(file)) throw new Error('Missing page: ' + slug);
  const html = fs.readFileSync(file, 'utf8');
  const title = html.split('<title>')[1]?.split('</title>')[0];
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/i) || [])[1];
  if (!title || seenTitles.has(title)) throw new Error('Missing or duplicate title: ' + slug);
  seenTitles.add(title);
  if (!canonical || !canonical.endsWith('/' + slug + '/')) throw new Error('Invalid canonical: ' + slug);
  for (const token of ['<h1', 'application/ld+json', 'FAQPage', 'toolWorkspace', 'tool-page.js']) {
    if (!html.includes(token)) throw new Error('Missing ' + token + ' in ' + slug);
  }
  if (!html.includes('data-tool="' + modes[slug] + '"')) throw new Error('Incorrect tool mode: ' + slug);
}
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const slug of pages) if (!home.includes('href="' + slug + '/"')) throw new Error('Homepage link missing: ' + slug);
const loader = fs.readFileSync(path.join(root, 'assets/js/tool-page.js'), 'utf8');
if (!loader.includes("fetch('../workspace.html'")) throw new Error('Shared editor loader path missing');
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
if ((sitemap.match(/<loc>/g) || []).length !== 7) throw new Error('Sitemap should contain homepage plus six tool pages');
console.log('VideoKit SEO contract passed: 6 dedicated pages, unique titles, canonicals, tool links and 7 sitemap URLs.');
