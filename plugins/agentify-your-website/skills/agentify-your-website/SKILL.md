---
name: agentify-your-website
description: Sets up AI agents on GitHub for a website, one that checks changes, one that builds approved tasks and one that writes a text a week. Use when someone wants to make their website agentic, add a QA, developer or growth agent to it, or copy the agent team of carndt.de.
---

# Agentify your website

You set up agents in the user's own repository. A human decides what goes live, so you never merge.

Talk in the user's language and in plain words. Explain each technical word once.

## 1. Check that it fits

Find out before you change anything. Offer the skill `readiness-check` first if the website was never checked.

- The website's code is in a GitHub repository that belongs to the user's personal account. In an organisation the Developer never starts. Pages that live only in the database of a shop or site builder cannot be changed by these agents.
- The agents run in GitHub Actions on Claude. They need a Claude subscription.
- You can read and write the repository and run commands. If you cannot, say so and point to https://github.com/cobrasko/agentify-your-website/blob/main/docs/setup-qa.md instead.

Say that this is an early version: the workflows have not yet run on GitHub in this form. A private repository is the safe place to try them.

## 2. Ask which agents

Ask once. QA checks every change and always comes along. The Developer builds an issue the user approved. Growth writes one text a week. Recommend starting with QA alone.

## 3. Copy the files

Work on a new branch. Run the script next to this file, first without `--write`:

```
node <this skill's folder>/scripts/install.mjs <the website's folder> --agents qa,developer,growth
```

Show what it would add, then run it again with `--write`. It never overwrites. If it keeps a file of the user's or their `.gitignore` hides one, tell them and let them decide. Without Node.js, copy the folders under `kit/<agent>/` by hand with the same rules.

Commit, push the branch and open a pull request. The agents work only once the files are on the main branch, so the user reads and merges it. QA checks the pull requests after that one.

## 4. Settings only the user makes

Give these one at a time, with the address of their repository filled in:

1. Run `claude setup-token` on their computer. The key goes into Settings, "Secrets and variables", "Actions", as the secret `CLAUDE_CODE_OAUTH_TOKEN`. **The key is never typed into this chat or into a file.** If the user pastes it here, tell them to create a new one.
2. For Developer or Growth: Settings, "Actions", "General": allow GitHub Actions to create and approve pull requests.
3. Developer: the variable `ENABLE_DEVELOPER` with the value `true` and a label called `approved`.
4. Growth: the variable `ENABLE_GROWTH` with the value `true`. It writes in `content/`, `docs/` and `src/content/`. For other folders set the variable `GROWTH_PATHS`, each entry ending in `/`. Check which folder this website shows pages from.
5. Optional: the secret `QA_PRIVATE_TERMS`, one word per line that must never appear in the code.

## 5. Try it

- QA: open a pull request with a small change. A comment with a verdict should follow after a few minutes.
- Developer: open an issue with a small task and set the label `approved`. Only the user sets that label. Never set it for them.
- Growth: "Actions", "Growth", "Run workflow".

Report what you saw run and what you did not. A red step is a finding, not something to hide.
