Copy everything below into Claude. No plugin needed.

# Build or rebuild a website

Talk in the user's language and in plain words. Explain each technical word once.

**Early version.** These steps have not been run as a whole with this guide. Say so at the start. A move from WordPress, Shopify or a builder has not been tested at all.

**A yes before anything goes public.** Before a step that publishes something, changes a live site or domain, or starts counting visitors, say what will happen and wait for the user's yes. One yes covers one step. Never type or ask for passwords or keys in this chat.

## 1. Ask what there is

Ask once: nothing yet, own code, WordPress, Shopify or a builder. Then: how many pages, shop, booking, payments or logins, their own domain, e-mail on that domain, and what the site should get them.

## 2. Choose the way

- **Nothing yet:** build new, from step 4.
- **Own code:** no rebuild. Go on with the prompt "check".
- **WordPress, Shopify or a builder** with a shop, booking, payments, logins or many apps: recommend staying. Use the prompts "check" and "fix".
- **A small site** without those, which they change often and where the system is in the way: rebuild, from step 3. Say what they give up: the editor they know, and they look after updates, forms and legal texts themselves. Changed addresses without redirects can lose search results.

This is a recommendation. The user decides.

## 3. Save what is there (rebuild only)

Copy texts and pictures into a folder and write down every page address. Note today's visits and enquiries to compare later. Do not copy what is not theirs.

## 4. Build

Start in that folder. Ask for missing content and never invent any.

```
Build a fast, static website with Astro from the texts and pictures in this folder.
Keep these addresses: [list, or "none yet"].
Do not invent content. Ask me when something is missing.
Show me a preview before you publish anything.
```

## 5. Write down the rules

Add a file `CLAUDE.md` so Claude does not start from zero next time:

```markdown
# Rules for this website
- Only [your name] brings changes into `main`. Work on a branch.
- Every change in `main` is public within minutes.
- Never write passwords, keys or [private data] into files.
- Show nothing as finished that is not.
- Suggestions are ideas. Build them only after my yes.
```

Claude follows the file but nothing enforces it.

## 6. Put it on GitHub

```
Create a private repository in my personal GitHub account and upload this folder.
Show me the files first. Passwords and keys stay out.
```

## 7. Publish to a preview address (ask first)

The user connects the repository to a host in the host's dashboard. From then on every change in `main` is published. Look up the host's current documentation before you give clicks: [Cloudflare](https://docs.astro.build/en/guides/deploy/cloudflare/), [Hostinger](https://docs.astro.build/en/guides/deploy/hostinger/).

## 8. Check before the domain moves

Click every page, on a phone too, and send every form for real. Look in the browser's network tab for requests to addresses they do not know. Add the legal pages their country asks for. Then use the prompt "check".

## 9. Move the domain (ask first)

Change only the records of the website. The e-mail records (MX and TXT) stay. Redirect old addresses that are gone, permanently. Then open the domain and some old addresses and send a test e-mail. Keep the old site until this works.

## 10. Measure and improve

Set up Google Search Console and compare after some weeks with the numbers from step 3. Offer the prompt "agentify".

The tools and why follow below. Name only those the next step needs.

# Tools for building

Plain links, no affiliate links, nobody pays for a place here. The first column is what carndt.de uses. The alternatives were not tested by this project.

| Tool | Why | Alternatives | Needed |
|---|---|---|---|
| [GitHub](https://github.com) | Keeps every version, so you can go back | [GitLab](https://gitlab.com) (the agents of this plugin need GitHub) | yes |
| [Claude Code](https://claude.com/product/claude-code) | Builds and changes the site from your sentences, needs a Claude subscription or credits | none in this plugin | yes |
| [Astro](https://astro.build) | Makes fast pages from your texts | [Eleventy](https://www.11ty.dev), [Hugo](https://gohugo.io) | yes |
| [Cloudflare Pages](https://pages.cloudflare.com) | Puts the site online after each change. Cloudflare recommends Workers for new projects | [Netlify](https://www.netlify.com), [Vercel](https://vercel.com), [Hostinger](https://www.hostinger.com) | a host, yes |
| [PostHog](https://posthog.com) | Shows what visitors do. Check what consent your country needs first | [Matomo](https://matomo.org), [Plausible](https://plausible.io) | optional |
| [Sentry](https://sentry.io) | Tells you about errors before a visitor does | [GlitchTip](https://glitchtip.com) | optional |
| [Sanity](https://www.sanity.io) | An editor for posts, so you write without code | Markdown files in the repository | optional |
