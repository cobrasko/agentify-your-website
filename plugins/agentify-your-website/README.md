# Agentify your website

Sets up AI agents for a website whose code is on GitHub. QA checks every change. The Developer builds what you approved. Growth writes one text a week. Nothing goes live until you merge it.

**Early version.** The setup was tried locally on a test website. The workflows have not yet run on GitHub in this form.

## Use it

In Claude Code:

```
/plugin marketplace add cobrasko/agentify-your-website
/plugin install agentify-your-website@agentify-your-website
```

Then say: "Agentify my website."

In Codex:

```
codex plugin marketplace add cobrasko/agentify-your-website
codex plugin add agentify-your-website@agentify-your-website
```

## You need

A GitHub repository of your own with the website's code. A Claude subscription, because the agents run on Claude, whichever assistant sets them up. Use counts against your subscription and your GitHub Actions minutes.

## What it does with your data

The setup copies files into your repository. It overwrites nothing, sends nothing and never asks for your key. Once switched on, the agents send the content of your repository and the texts of issues and pull requests to Anthropic through your own GitHub Actions. Growth also searches the web.

Made by [carndt.de](https://carndt.de/?utm_source=claude-plugin).
