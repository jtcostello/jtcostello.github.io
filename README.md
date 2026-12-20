# jtcostello.github.io

Personal website, built with [Astro](https://astro.build). Pushing to `master` builds the site and publishes it to GitHub Pages.

## Run it locally

```sh
npm install      # first time only
npm run dev      # live preview at http://localhost:4321, updates as you save
npm run build    # optional: full production build into dist/
```

## Where things live

| What | Where |
|---|---|
| Home page text | `src/pages/index.astro` |
| Name, tagline, social links | `src/data/site.ts` |
| Projects (one file each) | `src/content/projects/*.mdx` |
| Images | `src/assets/img/` (resized automatically at build time) |
| Publications | `src/data/papers.bib` (paste BibTeX from Google Scholar) |
| CV page | `src/pages/cv.astro`, PDF in `public/assets/pdf/` |
| Photos page | `src/pages/photography.astro`, photos in `src/assets/img/photography/` |
| Styles | `src/styles/global.css` |

## Add a project

Create `src/content/projects/my_project.mdx`:

```mdx
---
title: My Project
description: one-line summary shown on the card
date: 2026-03          # year-month
cover: ../../assets/img/myproject/cover.jpg
tags: ["hardware", "ML"]
order: 1               # lower shows first
featured: true         # show on the home page
---

Write in Markdown. Add images with:

<Figure src="myproject/photo.jpg" alt="what it shows" caption="optional caption" />
```

Put images in `src/assets/img/myproject/`. Short clips: save as `.mp4` and use the same `<Figure>` tag.

For interactive pieces, create a component in `src/components/` and import it at the top of the `.mdx` file.

## Publications

Add entries to `src/data/publications.yaml` (newest first within a year; that order is kept on the page). Fields: `title`, `authors`, `venue`, `year`, optional `etAl`, `highlight`, `brief` (text behind the "In brief" button), `preview` (thumbnail file in `src/assets/img/publication_preview/`) and `links` (`url` = main publisher page, used for the title link, `pdf`, `doi`, `html`, `code`, `blog`, `patent`).

## Instagram on the Photos page

The Photos page shows your latest Instagram posts first, then the photos in `src/assets/img/photography/`.
`scripts/fetch-instagram.mjs` pulls posts through the official Instagram API. It runs in the deploy workflow
(daily, plus every push) when the `INSTAGRAM_TOKEN` repository secret is set; without it the page just shows local photos.
Pushes to other branches run a preview build (no deploy) that you can download from the Actions tab.

To try it locally: `INSTAGRAM_TOKEN=... node scripts/fetch-instagram.mjs && npm run dev`.
