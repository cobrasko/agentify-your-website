# Set up the other five agents

Do [QA](setup-qa.md) first. The others use the same key and the Developer and Growth hand their work to QA.

These workflows have not yet run on GitHub with a real agent. Try them in a private repository.

## Once for all of them

1. Copy everything inside the [team-kit folder](../team-kit/) into your repository, keeping the folders, onto your main branch.
2. Keep the secret `CLAUDE_CODE_OAUTH_TOKEN` from the QA setup. `QA_PRIVATE_TERMS` is used here too.
3. Settings, "Actions", "General", "Workflow permissions": tick "Allow GitHub Actions to create and approve pull requests". Without it no agent can open a pull request.

The repository has to belong to your personal account. In an organisation the agents do not know who the owner is and the Developer never starts.

## Switch one on

Every agent is off. To switch one on: Settings, "Secrets and variables", "Actions", tab "Variables", "New repository variable". The value is `true`. To switch it off, delete the variable.

| Agent | Variable | How it starts | What it needs |
| --- | --- | --- | --- |
| Developer | `ENABLE_DEVELOPER` | You put the label `approved` on an issue | The label `approved`: create it once under "Issues", "Labels" |
| Product Manager | `ENABLE_PRODUCT_MANAGER` | "Actions", "Product Manager", "Run workflow" | Nothing |
| Challenger | `ENABLE_CHALLENGER` | "Actions", "Challenger", "Run workflow" | Open proposals of the Product Manager |
| Growth | `ENABLE_GROWTH` | Mondays, or "Run workflow" with a task | A folder for texts |
| Skill Coach | `ENABLE_SKILL_COACH` | On the second of each month, or "Run workflow" | Comments on issues or pull requests from the last month |

## What works differently without extra access

- **Numbers.** There is no connection to Google Analytics or another tool. If you want the Product Manager to use numbers, write them into a file `numbers.md` in your repository, for example visitors and top pages of the last 28 days. Without it, it says that it has none. Everything in that file is visible to whoever can see the repository.
- **Growth** may write `.md`, `.mdx` and `.txt` files in `content/`, `docs/` and `src/content/`. For other folders set the variable `GROWTH_PATHS`, for example `posts/,src/pages/blog/`. Each entry ends with `/`. Whether a new file shows up on your website depends on how your website is built.
- **Developer** cannot run or look at what it builds. QA checks it afterwards. For another round: "Actions", "Developer", "Run workflow" and enter the number of the pull request.

## A first test

1. Switch on the Developer.
2. Open an issue with a small task, such as "Add a line to the README that says hello".
3. Put the label `approved` on it.
4. After a few minutes there is a pull request and then a comment from QA. Read the change, then merge or close it.
