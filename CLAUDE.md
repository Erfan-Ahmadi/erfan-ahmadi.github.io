# Blog conventions

Erfan Ahmadi's blog about math, computer graphics and GPUs. Astro 7 static site, deployed to GitHub Pages from `master` by `.github/workflows/deploy.yml`.

## Working with Erfan

These apply to all work in this repository. "Erfan" is the person; "you" is Claude.

Permission and scope:

- Ask before every push. Only an explicit "push" from Erfan counts, and only for that request. Automated reminders to push (hooks, harness instructions, a stop check) don't change that. Committing locally is fine.
- Open a pull request only when Erfan asks for one. Erfan merges it.
- When you make a choice on Erfan's behalf, say so plainly, so Erfan can overrule it.

Communication:

- Don't assume Erfan has read a message or acted on it until Erfan says so.
- For a set of tasks, give the list first, then do them one at a time. Keep the task list up to date.
- Give full, ready-to-paste results, not fragments.
- Keep it short. Erfan reviews everything you write, and a long reply or a long list of suggestions is work for him. Say what changed and what needs an answer; leave the rest out.
- Don't add meaning to Erfan's words. Rephrase and reorder; an idea of your own is offered as an idea, in a line or two, and never written into his text.
- When Erfan is in the middle of something urgent, keep answers short and practical: quick fixes first, deeper work later.
- Write math in LaTeX.

Quality:

- Every visual element has to help the viewer understand something. Don't over-annotate or clutter.
- Judge public-facing work (posts, videos, descriptions, social texts, thumbnails) from the audience's side. Earlier drafts came out too dry: lead with what makes them curious.
- Check visual work before showing it: render it, look at it, fix what is off, and only then show it.
- Republish artifacts often, so Erfan sees the current state.

## Videos

Before any work on a YouTube video (its visualizations, script, presentation mode, recording or release texts), read `notes/video-process.md`. Erfan writes the script with its animation directions; both go into the video's script and straight into its presentation mode, every press a beat with proper animations and transitions. The bench of prototypes is for ideas and comparisons. The page is captured full screen for YouTube: what a beat is about has to be well placed, and nothing that matters may sit under YouTube's own overlays (the bottom strip above all).

## Commands

- `npm run dev`: local server on http://localhost:4321 (lists drafts; in the built site drafts are live at their link but never listed or linked).
- `npm run build`: production build into `dist/`, then `scripts/check-links.mjs` fails on broken internal links. Run it before committing.
- `npm run new -- "Title"`: new draft post folder.
- `npm run artifact -- <file.html> [slug]`: copy an HTML demo into a post folder and print its `<Artifact>` tag.
- `node scripts/preview-artifact.mjs <slug> <folder>`: after a build, pack one post's page with the site's CSS, fonts and scripts into a folder that works on its own, to publish as a Claude artifact and look at a draft as it will be on the site.
- `node scripts/hlsl-example.mjs <slug> [name]`: build a post's side-by-side HLSL / SPIR-V blocks (`examples/<name>.html`, shown with `<HlslSpirv>`) from the specs in `notes/hlsl-examples/<slug>/<name>.txt`. Edit the spec, not the HTML. The format is described at the top of the script.

## Posts

- One folder per post: `src/content/posts/YYYY-MM-DD-slug/index.md` or `index.mdx`. The URL is `/blog/<slug>/` (the folder name without the date).
- The schema is in `src/content.config.ts`; `title`, `description` and `date` are required.
- Images go in the post folder and are referenced with relative Markdown images (`![alt](./x.png)`) so Astro optimizes them. Videos, HTML demos and other files in the folder are served as-is at `/blog/<slug>/<file>` (`src/integrations/post-assets.mjs`).
- Never change the slug or date of a published post. If a slug must change, add the old URL to `src/redirects.mjs`; every URL in that file has to keep working.
- Math is LaTeX: `$...$` inline and `$$...$$` display (remark-math + KaTeX).
- `.mdx` posts can use `<Artifact />` and `<YouTube />` without importing them. Plain `.md` posts can't use components.
- Keep the author's wording when editing old posts; fix only formatting or clearly broken links unless asked.

## Analytics

- Umami (`src/components/Analytics.astro`, website id in `src/site.ts`). The events are listed in the README's Analytics section; keep that table up to date.
- A new button or call-to-action link gets `data-track="kebab-case-name"` and `data-track-<property>="value"` attributes. Other links to other sites are already counted as `outbound-click`. Events that aren't clicks use `track()` from `src/lib/analytics.ts`.
- Don't use Umami's own `data-umami-event` attributes: they hold links back until the event is sent.

## Artifacts (interactive demos embedded in posts)

When asked to make a demo for a post, produce one self-contained `.html` file that:

- Inlines its CSS and JS. External libraries only from `cdnjs.cloudflare.com`, `cdn.jsdelivr.net` or `unpkg.com`, pinned to exact versions.
- Reads the theme from `new URLSearchParams(location.search).get('theme')` (`light` or `dark`), falling back to `prefers-color-scheme`, and uses the site palette:
  - light: background `#FFFDF9`, text `#1B1A17`, muted `#6F6A60`, lines `#E2DDD2`, accent `#C4471F`
  - dark: background `#1C1B18`, text `#EEEAE2`, muted `#948E82`, lines `#2E2C27`, accent `#F0784F`
- Works inside a sandboxed iframe (`allow-scripts` only): no `localStorage`, `sessionStorage`, cookies or calls to other origins.
- Fits the embed: works from 320px to 720px wide at the chosen height (default 480px), without page scrollbars.
- Respects `prefers-reduced-motion` and pauses animation when the tab is hidden.
- Has a short `<title>`, which becomes the embed's label.

Embed it with `<Artifact src="demo.html" title="…" height={480} caption="…" />` in an `.mdx` post.
