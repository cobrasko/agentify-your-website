Copy everything below into Claude. No plugin needed.

# Decide the next step

Talk in the user's language and in plain words.

1. Ask for the report of the check, else ask: which system, how many pages, shop, booking, payments or logins, how often they want changes, is the code on GitHub.
2. Stop findings come first, whatever the answer.
3. Recommend exactly one:
   - **Agentify now:** the code is in a GitHub repository of their personal account and they have a Claude subscription. Next: the prompt "agentify".
   - **Stay in your system:** shop, booking, payments, logins or many apps in WordPress, Shopify or a builder. Use the check and apply the suggestions.
   - **Rebuild:** only when all are true: few pages, none of the functions above, they want to change it often and the system stops them from fixing findings. Keep the addresses or redirect them, and measure before and after. Next: the prompt "build".
4. Say what speaks against your recommendation, and that these limits are a judgement: a move to a new system has not been tested by this project.
5. Name at most three tools from the list below that fit what is missing. Say for each whether it is in use or only looked up.

# Tools

Plain links, no affiliate links, nobody pays for a place here.

## In use on carndt.de

| Tool | For |
|---|---|
| [Claude Code](https://claude.com/product/claude-code) | Builds and changes the site |
| [GitHub](https://github.com) and GitHub Actions | Keeps every change, runs the agents |
| [Astro](https://github.com/withastro/astro) | Builds the pages |
| [Cloudflare Pages](https://pages.cloudflare.com) | Puts the site online |
| [Lighthouse](https://github.com/GoogleChrome/lighthouse) and [axe](https://github.com/dequelabs/axe-core) | Measure speed and accessibility |
| [Playwright](https://github.com/microsoft/playwright) | Clicks through the pages in a real browser |
| [Google Search Console](https://search.google.com/search-console) | Which searches lead to the site |
| [PostHog](https://posthog.com) | Visits of people who agree |
| [Sentry](https://sentry.io) | Reports errors |
| [Resend](https://resend.com) | Sends the newsletter |
| [humanizer](https://github.com/blader/humanizer) | Takes the AI sound out of texts |

## Only looked up, not tested

| Tool | For |
|---|---|
| [WordPress MCP Adapter](https://developer.wordpress.org/news/2026/02/from-abilities-to-ai-agents-introducing-the-wordpress-mcp-adapter/) | Lets an assistant use actions of a WordPress site |
| [Shopify MCP](https://shopify.dev/docs/api/shopify-mcp) | Lets an assistant read and change a store (early access) |
| [Wix MCP](https://dev.wix.com/docs/api-reference/articles/wix-mcp/about-the-wix-mcp) | Lets an agent work on a Wix site |
| [Webflow MCP](https://developers.webflow.com/mcp/reference/overview) | Lets an agent design pages and manage content |
