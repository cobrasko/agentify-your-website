---
name: readiness-decide
description: Recommends whether to agentify a website now, stay in the current system or rebuild it, and names fitting tools. Use after a readiness check or when someone asks whether to leave WordPress, Shopify or a site builder.
---

# Decide the next step

Talk in the user's language and in plain words.

1. Read `readiness-report.md` if it exists, else run the skill `readiness-check` first or ask: which system, how many pages, shop, booking, payments or logins, how often they want changes, is the code on GitHub.
2. Stop findings come first, whatever the answer.
3. Recommend exactly one:
   - **Agentify now:** the code is in a GitHub repository of their personal account and they have a Claude subscription. Next: the skill `agentify-your-website`.
   - **Stay in your system:** shop, booking, payments, logins or many apps in WordPress, Shopify or a builder. Use the check and apply the suggestions.
   - **Rebuild:** only when all are true: few pages, none of the functions above, they want to change it often and the system stops them from fixing findings. Keep the addresses or redirect them, and measure before and after. Next: the skill `build-website`.
4. Say what speaks against your recommendation, and that these limits are a judgement: a move to a new system has not been tested by this project.
5. Name at most three tools from [tools.md](tools.md) that fit what is missing. Say for each whether it is in use or only looked up.
