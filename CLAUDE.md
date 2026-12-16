# CLAUDE.md

Context for working in this repo. Sections marked **(proposed)** are not decided yet. Confirm them before building on them, then update this file.

## What we're building

The website for **CacheMore**, a small local business (3 people) built around **treasure tourism and geocaching**. The business also runs an annual geocaching event, **Camp CacheMore**. Each year adds new event content, and past years stay up as an archive.

- **Hosting:** GitHub Pages, eventually on a custom domain. The site is fully static, with no backend.
- **Editors:** Copy must be easy for a mostly non-technical person to change. Keep content separate from code, so fixing a typo or updating a date never means touching a component.
- **Content source:** Copy and ideas usually arrive as a Google Doc from the product stakeholder. A developer (or Claude) turns them into site content.
- **Future scope:** Two older React + MUI sites will move into this one under their own URL paths (e.g. `/<old-site>/`). Rewriting them from scratch is expected.

## Stack

- **Astro** (static output) with TypeScript in strict mode. Pages ship no JavaScript by default. If something needs interactivity, make it an island, in React if that's useful.
- **Content collections:** Markdown/MDX and YAML under `src/content/`, with a Zod schema for each collection in `src/content.config.ts`. A bad edit fails the build, and the live site stays as it was.
- **Styling:** Design tokens are CSS custom properties in `src/styles/tokens.css`. Base styles are in `src/styles/global.css`, and components use scoped `<style>`. No MUI, no CSS framework. Fonts (Barlow Condensed for headings, Inter for body) are self-hosted from `@fontsource` packages.
- **Interactivity:** small vanilla `<script>`s inside the components that need them (header menus, countdown, stories carousel). Reach for a framework island only if something outgrows that.
- **pnpm** on Node 24 (devcontainer). Prettier with `prettier-plugin-astro`.

## Commands

- `pnpm dev`: dev server at http://localhost:4321
- `pnpm build`: runs `astro check` (type check), then the static build into `dist/`
- `pnpm preview`: serves `dist/`
- `pnpm format`: Prettier

## Layout

```
src/
  content.config.ts          # collection schemas
  content/
    home/home.yaml           # every home page section, top to bottom
    cachemore/*.md           # one Camp CacheMore event per file
    pages/                   # one .md per standalone page (none yet)
    settings/site.yaml       # site name, contact email, current event year, announcement bar, social links
    settings/navigation.yaml # header menus and footer
  assets/                    # logo; uploads/ holds images added through Pages CMS
  layouts/                   # BaseLayout (html shell), PageLayout (a `pages` entry), EventLayout (an event)
  components/                # Header, Footer and shared pieces; home/ holds the home page sections
  lib/                       # url()/resolveLink() for base-path-safe links, settings and event loaders
  pages/                     # routes, kept thin: load an entry and hand it to a layout
  styles/                    # tokens.css, global.css
public/                      # favicons and other files served as-is
.github/workflows/deploy.yml
```

- The home page was built from the stakeholder's Claude prototype ("CacheMore.com prototype"). Text in `[square brackets]` and photo placeholders are deliberate: they mark where real content goes, so keep them until it arrives.
- Every file in `src/content/pages/` is published at `/<filename>/` by `src/pages/[...slug].astro`. The folder is empty for now, which makes the build print a harmless "collection is empty" warning.
- Events: `/cachemore/` shows the event whose `startDate` year matches `currentCacheMoreYear` in `site.yaml`; `/cachemore/<year>/` exists for every event (the archive). The file name doesn't matter. An event with a `footer` in its frontmatter (only 2026 so far, ported from last year's event site) shows that `EventFooter` on its pages in place of the site footer.
- Links in content files: a path starting with `/` is a page on this site and goes through `resolveLink()`; anything else (`https://...`, `#`) is used as-is. `#` means "page not built yet".

Planned additions:

- A `stories` collection to replace the placeholder story cards and menu entries.
- A `team` collection.
- Site search (the prototype's header had a search button; it was left out until there's search, e.g. Pagefind).
- A newsletter provider: set `signupFormAddress` in `navigation.yaml` and check that the provider expects an `email` field.

## Editing UI: Pages CMS

Non-technical editors use [Pages CMS](https://pagescms.org), which edits this repo through GitHub. Each save is a commit to `main`, and every commit triggers a deploy. `.pages.yml` at the repo root tells Pages CMS which folders and files to show and which form fields to use for each.

- `.pages.yml` lists **collections (folders) and settings files**, not individual pages. A new page in an existing folder needs no config change.
- **Whenever a collection's schema in `src/content.config.ts` changes, update `.pages.yml` to match.** That covers adding, renaming or removing fields and adding new collections. Otherwise editors either can't see the field or save files that fail the build.
- A Markdown body is the special `body` field (`type: rich-text`).
- Saving through Pages CMS may drop comments from YAML files. Don't put anything important in YAML comments.
- **Images:** Pages CMS uploads to `src/assets/uploads/` and saves paths as `../../assets/uploads/<file>`, relative to the content file, so `astro:assets` processes them and the base path is handled. That prefix only works for content files exactly two folders below `src/` (like `src/content/home/home.yaml`); keep new image-bearing collections at that depth or change `media.output`.
- A photo slot (`photo: { placeholder, image, alt }`) shows its placeholder until an image is set, and the schema refuses an image without alt text.
- Optional groups and fields an editor leaves empty may be saved as empty strings or `null`. The schema helpers `optionalText`, `optionalGroup`, `flag` and `list` in `content.config.ts` treat those as "not set"; use them for new optional fields.

## Deployment

- `.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push to `main`, and can also be started by hand.
- `actions/configure-pages` reads the repo's Pages settings and passes them to the build as `SITE`/`BASE` env vars. The same code works at `<user>.github.io/cachemore/` and on a custom domain.
- The custom domain is set in the repo's **Settings → Pages**. With Actions-based deploys, a `public/CNAME` file is ignored, so don't add one.
- Because the base path can change, build every internal link and `public/` asset path with `url()` from `src/lib/url.ts`. Never hard-code `/something`.

## Conventions

- **Comments:** Write self-documenting code: clear names and small, obvious components. Only comment when it adds what the code can't say, such as a non-obvious _why_, a workaround, or an external constraint. Don't write comments that restate the code, label sections, or describe what a file is. The one exception is comments in editor-facing content files (e.g. `site.yaml`), which guide non-technical editors.
- Editor copy belongs in `src/content/`, never hard-coded in components or pages.
- Values an editor might change (contact info, social links, current event year) go in `src/content/settings/`.
- If a value or pattern appears twice, turn it into a token or a component. Components use tokens, not hard-coded colors or sizes.
- Name frontmatter fields in plain English (`eventDate`, `registrationLink`), because editors will read them.
- Images: use `astro:assets` `<Image>`, and make alt text required in the schema.
- Accessibility: semantic HTML, sufficient contrast, keyboard-reachable interactive elements, visible focus.
- Keep the site static. Use a third-party embed (forms, ticketing) instead of adding a backend.

## Turning a Google Doc into content

1. Export the doc as Markdown (File → Download → Markdown), or paste it in.
2. Split it into the right collection entries. Move structured facts (dates, links, prices) into frontmatter.
3. Strip Google Docs artifacts: escaped characters, stray bold, smart quotes in URLs.
4. Ideas that aren't copy ("maybe we add X") go in the PR description or a TODO, not on the page.

## Open questions

- The custom domain name.
- The names and paths of the two legacy sites.
- Brand: colors, fonts and the logo come from the prototype (navy, blue, gold; Barlow Condensed and Inter). Two text colors were nudged darker or lighter than the prototype to meet contrast: `--color-rust` and `--color-gold-on-blue`. Confirm with the stakeholder.
