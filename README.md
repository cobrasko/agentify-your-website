# Agentify your website

The team of AI agents behind [carndt.de](https://carndt.de/?utm_source=agent-repo), a website that tries to improve itself while a human approves every change. Six agents, each with one job. You add them one at a time and nothing goes live without you.

**Early version.** The workflows here have not yet run on GitHub in this form. Try them in a private repository first. The readiness check has not yet had a whole run with Claude and was not tried on WordPress or Shopify.

## Let Claude set it up

In Claude Code:

```
/plugin marketplace add cobrasko/agentify-your-website
/plugin install agentify-your-website@agentify-your-website
```

Then say "Check my website" or "Agentify my website". The plugin first checks [fixed rules](plugins/agentify-your-website/skills/readiness-check/rules.md), on any system, and each step is also a [prompt to copy](prompts/). The [plugin](plugins/agentify-your-website/) copies QA, the Developer and Growth into your repository and walks you through the settings.

## The team

| Agent | What it does | Job description | Ready to copy |
| --- | --- | --- | --- |
| QA | Checks every change before you decide | [qa](qa/.claude/skills/qa/SKILL.md) | **Yes, [with workflow and scripts](docs/setup-qa.md)** |
| Developer | Builds what you approved | [developer](team/developer.md) | [Workflow](docs/setup-team.md), not yet run on GitHub |
| Product Manager | Proposes next steps, from your numbers if you have them | [product-manager](team/product-manager.md) | [Workflow](docs/setup-team.md), not yet run on GitHub |
| Challenger | Argues against a proposal before you say yes | [challenger](team/challenger.md) | [Workflow](docs/setup-team.md), not yet run on GitHub |
| Growth | Finishes one piece a week that brings visitors | [growth](team/growth.md) | [Workflow](docs/setup-team.md), not yet run on GitHub |
| Skill Coach | Improves the job descriptions from repeated mistakes | [skill-coach](team/skill-coach.md) | [Workflow](docs/setup-team.md), not yet run on GitHub |

Start with [QA](docs/setup-qa.md). It only reads and comments, so the worst it can do is be wrong. The other five are [switched off until you turn them on](docs/setup-team.md), one at a time.

[How they work together](docs/how-they-work-together.md) · [What it costs](docs/costs.md) · [Safety](docs/safety.md)

## What you need

- The code of your website in a GitHub repository. If your pages live in the database of a system such as a shop or site builder, the agents cannot see or change them. Shopify can [connect themes to GitHub](https://shopify.dev/docs/storefronts/themes/tools/github), but not your products or page content.
- A Claude subscription. The workflows run on Claude. The job descriptions are plain text and can be used with other AI, but then you have to build the workflow yourself.

No GitHub? Start with the [chat agents](chat-agents/). You paste a text into ChatGPT, Gemini or Claude.

## What the team has done so far and what not

carndt.de went online on December 21, 2026, so this is very young.

- QA ran 95 times from December 21 to 27 and is the part that has proven useful.
- In the same week the other agents ran only a few times: Developer 2, Product Manager 2, Challenger 1, Growth 9, Skill Coach 2.
- Most changes to carndt.de were built by a human working with Claude in a chat, not by the Developer agent.
- There is no measured effect on visitors yet.

The files in this repository are a cleaned up version of what runs there:

| | Status |
| --- | --- |
| QA scripts in a fresh repository | Run locally with a stand-in for GitHub |
| QA workflow on GitHub Actions, with a real agent | Not yet run in this form |
| Scripts of the other five | Run locally with a stand-in for GitHub |
| Workflows of the other five on GitHub Actions, with a real agent | Not yet run |
| Chat agents and guides | Not yet tried as written |

## Feedback

Tried something? [Tell us what worked and what was wrong](../../issues/new?template=feedback.yml). The report is public, so leave out private data. A human reads each one and decides what changes.

## Licence

[MIT](LICENSE). You may use, change and share everything here, also for paid work. Keep the licence file with copies.
