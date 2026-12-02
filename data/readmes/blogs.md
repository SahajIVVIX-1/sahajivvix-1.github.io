# blog.sahaj.si

The source of **Sahaj Saliya's notebook**: a static blog of verified technical notes, research-paper digests and AI
release summaries. **Live at [blog.sahaj.si](https://blog.sahaj.si).** Portfolio: [info.sahaj.si](https://info.sahaj.si).

## What is in it

About 4,400 posts, all kept in this repo as Markdown with front matter:

| Section | Posts | What it is |
| --- | --- | --- |
| **Study guides** | ~1,300 | A topic-by-topic curriculum across **15 engineering phases** (Python for AI and systems onward), 2023-08 to 2026-10. Each post has its own Mermaid diagram. Code is run before it is published. |
| **Paper digests** | ~1,500 | Breakdowns of papers from arXiv and Hugging Face Daily Papers: architecture, maths (LaTeX), benchmarks, primary sources. Monthly digests live in `data/digests/`. |
| **AI updates** | ~120 | Factual summaries of model releases, technical reports and library milestones, from official feeds, model cards and GitHub releases. |
| **Projects** | ~13 | Write-ups of Sahaj's own projects. |

The site also has a learning path, a calendar archive, tag pages, full-text search (Pagefind plus a command palette),
an RSS feed and a sitemap. Every post lists its sources with a fetch date.

## Principles

- **Verified sources.** Posts cite primary sources: arXiv, GitHub repositories, official announcements.
- **Mathematical rigour.** Concepts come with LaTeX derivations (KaTeX), not analogies.
- **Executable code.** Algorithms ship as complete, self-contained Python or PyTorch blocks with checked output.
- **Licence-aware.** Paper licences are looked up from arXiv, and only reusable material is reproduced.

## Stack

Next.js 15 (static export, `output: 'export'`), React 19, TypeScript, Tailwind CSS, unified/remark/rehype for
Markdown, KaTeX for maths, Shiki for code, Mermaid for diagrams, Pagefind for search. Hosted on GitHub Pages
(`gh-pages` branch, custom domain in `public/CNAME`).

## Layout

```
src/content/posts/<year>/   the posts (Markdown with front matter)
src/app/                    routes: papers, ai, study, learning-path, projects, archive, tags, search, about
src/components/             UI: navbar, search palette, post lists, heatmap, Mermaid renderer, progress bar
src/lib/                    post loading, Markdown pipeline, constants
src/data/learning-path.json the 15 phases and their topics
scripts/                    fetch, new, daily, curriculum and diagram builders, RSS, index, deploy
data/                       raw fetched sources by date, ai-picks.json, monthly paper digests
public/                     fonts, images, brand, CNAME, generated rss.xml and search/blog indexes
```

## Run it

Needs Node 20 or newer. The full build handles thousands of pages and needs a lot of memory (the scripts set 8 GB).

```sh
npm ci
npm run dev      # local dev server
npm run build    # blog index, Next export to out/, RSS, Pagefind search index
```

## Writing and fetching

```sh
npm run new -- --date 2026-10-30 --category ai "Title"                 # a draft post skeleton
npm run fetch -- --from 2026-10-01 --to 2026-10-31 --category papers   # papers | ai | study | all
npm run daily                                                          # today's AI updates and one paper
```

`fetch` saves raw sources to `data/sources/YYYY-MM-DD/` and writes draft skeletons (`draft: true`) to `data/drafts/`
(ignored by git). Posts are finished by hand and moved to `src/content/posts/`.

Front matter used by every post:

```yaml
title: "..."
date: "2026-10-30"
categories: ["ai"]        # papers | ai | study | projects
tags: ["llm", "agents"]
summary: "..."
sources:
  - { title: "...", url: "https://...", publisher: "...", fetched_at: "2026-10-30T00:00:00.000Z" }
```

## Deploy

```sh
npm run deploy
```

Builds the last **commit** (not the working tree, so drafts in progress never ship) in `.tmp/deploy` and publishes
`out/` to the `gh-pages` branch through a git worktree. The `gh-pages` npm package fails on Windows with this many
pages, which is why the script does it with git directly.

## Author

Sahaj Saliya, B.Tech ICT student at Pandit Deendayal Energy University (PDEU), Gandhinagar (2023 to 2027). LLMs,
generative AI, computer vision and agents. © Sahaj Saliya. The posts' own sources keep their authors' licences.
