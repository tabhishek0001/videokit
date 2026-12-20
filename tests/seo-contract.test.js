const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const pages = ['trim-video','merge-videos','convert-video','resize-video','extract-audio','remove-audio'];
const seenTitles = new Set();
for (const slug of pages) {
  const file = path.join(root, slug, 'index.html');
  if (!fs.existsSync(file)) throw new Error('Missing page: ' + slug);
  const html = fs.readFileSync(file, 'utf8');
  const title = (html.match(/<title>(.*?)<\\/title>/i) || [])[1];
  const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/i) || [])[1];
  if (!title || seenTitles.has(title)) throw new Error('Missing or duplicate title: ' + slug);
  seenTitles.add(title);
  if (!canonical || !canonical.endsWith('/' + slug + '/')) throw new Error('Invalid canonical: ' + slug);
  for (const token of ['<h1', 'application/ld+json', 'FAQPage', 'toolWorkspace', 'tool-page.js', 'workspace.html']) {
    if (!html.includes(token)) throw new Error('Missing ' + token + ' in ' + slug);
  }
  if (!html.includes('data-tool="' + (slug === 'extract-audio' || slug === 'remove-audio' ? slug : slug.replace('-video','')) + '"')) throw new Error('Incorrect tool mode: ' + slug);
}
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const slug of pages) if (!home.includes('href="' + slug + '/"')) throw new Error('Homepage link missing: ' + slug);
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
if ((sitemap.match(/<loc>/g) || []).length !== 7) throw new Error('Sitemap should contain homepage plus six tool pages');
console.log('VideoKit SEO contract passed: 6 dedicated pages, unique titles, canonicals, tool links and 7 sitemap URLs.');
