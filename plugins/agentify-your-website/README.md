# Agentify your website

First checks whether your website is ready, on any system. Then sets up AI agents for a website whose code is on GitHub. QA checks every change. The Developer builds what you approved. Growth writes one text a week. Nothing goes live until you merge it.

**Early version.** Tried: the check script on test pages and one live website, and the setup on a local test website. Not yet tried: a whole run of the check or the building guide with Claude, any WordPress or Shopify site, and the agent workflows on GitHub in this form.

## Use it

In Claude Code:

```
/plugin marketplace add cobrasko/agentify-your-website
/plugin install agentify-your-website@agentify-your-website
```

Then say "Check my website" or "Agentify my website". The steps work alone or together:

| Skill | Does |
| --- | --- |
| readiness-check | Checks fixed [rules](skills/readiness-check/rules.md) and writes a report |
| readiness-fix | Fixes one finding, as code or as clicks for your system |
| readiness-decide | Agentify, stay or rebuild, with fitting [tools](skills/readiness-decide/tools.md) |
| build-website | Building guide for a new site or a rebuild, with [tools](skills/build-website/tools.md) |
| agentify-your-website | Sets up the agents |

Without the plugin, copy the [prompts](../../prompts/).

## You need

The check needs only your address. For the agents: a GitHub repository of your own with the website's code. A Claude subscription, because the agents run on Claude. Use counts against your subscription and your GitHub Actions minutes.

## What it does with your data

The check opens your website from your computer and changes nothing. The setup copies files into your repository. It overwrites nothing, sends nothing and never asks for your key. Once switched on, the agents send the content of your repository and the texts of issues and pull requests to Anthropic through your own GitHub Actions. Growth also searches the web.

Made by [carndt.de](https://carndt.de/?utm_source=claude-plugin).
