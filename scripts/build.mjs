import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Marked } from 'marked';
import { layout, homePage, blogPage, postPage, notFoundPage } from './templates.mjs';
import { site } from '../site.config.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const out = path.join(root, '_site');
const postsDir = path.join(root, 'posts');

function parsePost(slug) {
  const where = `posts/${slug}/index.md`;
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`posts/${slug}: use only lowercase letters, numbers and dashes in the folder name`);
  }
  const file = path.join(postsDir, slug, 'index.md');
  if (!fs.existsSync(file)) throw new Error(`${where} is missing`);
  const source = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!match) throw new Error(`${where} must start with a --- block containing title and date`);

  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const i = line.indexOf(':');
    if (i < 0) throw new Error(`${where}: can't read the line "${line}"`);
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  if (!meta.title) throw new Error(`${where} needs a title`);
  const date = new Date(`${meta.date}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== meta.date) {
    throw new Error(`${where} needs a date like 2026-12-29`);
  }
  return {
    slug,
    title: meta.title,
    date: meta.date,
    description: meta.description || '',
    draft: meta.draft === 'true',
    body: source.slice(match[0].length),
  };
}

function renderPost(post) {
  const dir = path.join(postsDir, post.slug);
  // Exact names, because Windows ignores upper/lower case but GitHub's servers don't.
  const files = new Set(fs.readdirSync(dir, { recursive: true }).map((f) => f.replaceAll('\\', '/')));
  const md = new Marked({
    walkTokens(token) {
      if (token.type !== 'image' || /^([a-z]+:|\/)/i.test(token.href)) return;
      const name = path.posix.normalize(decodeURIComponent(token.href.split(/[?#]/)[0]));
      if (!files.has(name)) {
        throw new Error(`posts/${post.slug}/index.md uses the image "${name}", but it isn't in that folder (check upper/lower case)`);
      }
    },
    renderer: {
      image(token) {
        const img = `<img src="${esc(token.href)}" alt="${esc(token.text)}" loading="lazy">`;
        return token.title ? `<span class="figure">${img}<span class="caption">${esc(token.title)}</span></span>` : img;
      },
    },
  });
  return md.parse(post.body);
}

export const esc = (s) =>
  String(s).replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function write(file, html) {
  const target = path.join(out, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html);
}

export function build({ drafts = false } = {}) {
  const posts = fs.existsSync(postsDir)
    ? fs.readdirSync(postsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => parsePost(d.name))
        .filter((p) => drafts || !p.draft)
        .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug))
    : [];
  for (const post of posts) post.html = renderPost(post);
  const intro = new Marked().parse(fs.readFileSync(path.join(root, 'home.md'), 'utf8'));

  fs.rmSync(out, { recursive: true, force: true });
  fs.cpSync(path.join(root, 'static'), out, { recursive: true });
  write('index.html', layout({ path: '/', description: site.description, body: homePage(intro) }));
  write('blog/index.html', layout({ path: '/blog/', title: 'Blog', description: `Blog posts by ${site.name}`, body: blogPage(posts) }));
  write('404.html', layout({ path: '/404.html', title: 'Page not found', description: site.description, body: notFoundPage() }));
  for (const post of posts) {
    fs.cpSync(path.join(postsDir, post.slug), path.join(out, 'blog', post.slug), {
      recursive: true,
      filter: (src) => path.basename(src) !== 'index.md',
    });
    write(`blog/${post.slug}/index.html`, layout({
      path: `/blog/${post.slug}/`, title: post.title, description: post.description || post.title, body: postPage(post), article: true,
    }));
  }
  return posts.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(`Built _site with ${build()} published post(s).`);
  } catch (error) {
    // Marked adds a "please report this" line to errors thrown inside it.
    console.error(`\nBuild failed: ${error.message.split('\n')[0]}\n`);
    process.exit(1);
  }
}
