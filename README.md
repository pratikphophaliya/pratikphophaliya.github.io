# pratikphophaliya.github.io

My personal site and blog. Every push to `main` publishes it.

## Write a post

```bash
npm run new "My first post"
```

This creates `posts/my-first-post/index.md`. Open it and write in Markdown.

**Images:** paste one straight into the file in VS Code or Antigravity, or put it in the post's folder and write:

```md
![What the image shows](photo.jpg "Optional caption")
```

Readers can click any image to open and zoom it.

**Preview:** run `npm run dev`, open http://localhost:4000 and refresh after each change.

**Publish:**

```bash
git add .
git commit -m "New post"
git push
```

Add `draft: true` under the title to keep a post out of the live site. The file is still visible in this repo.

**From the browser instead:** on GitHub, choose Add file > Create new file, name it `posts/my-first-post/index.md`, and start it with:

```
---
title: My first post
date: 2026-12-29
---
```

Then upload images into the same folder with Add file > Upload files. Upload the images before a post that uses them, or the build will stop until they're there.

## Change the site

| What | Where |
|---|---|
| Intro text | `home.md` |
| Links, location, projects | `site.config.mjs` |
| Photo and project images | `static/images/` |
| Colours and layout | `static/style.css` |

First time on a new computer: `npm install`.
