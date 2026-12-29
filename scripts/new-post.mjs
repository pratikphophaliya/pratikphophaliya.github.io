import fs from 'node:fs';
import path from 'node:path';
import { root } from './build.mjs';

const title = process.argv.slice(2).join(' ').trim();
const slug = title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s-]+/g, '-').replace(/^-|-$/g, '');
if (!slug) {
  console.error('Give the post a title, using some English letters or numbers:  npm run new "My first post"');
  process.exit(1);
}
const dir = path.join(root, 'posts', slug);
if (fs.existsSync(dir)) {
  console.error(`posts/${slug} already exists.`);
  process.exit(1);
}
const now = new Date();
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, 'index.md'), `---\ntitle: ${title}\ndate: ${date}\ndescription: \n---\n\nStart writing here.\n`);
console.log(`Created posts/${slug}/index.md`);
