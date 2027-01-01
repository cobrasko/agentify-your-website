# Set up QA

Allow 20 minutes. You need your website's code on GitHub and a Claude subscription.

1. Copy everything inside the [qa folder](../qa/) into your repository, keeping the folders. The hidden folders `.github` and `.claude` must come along. Put these files on your main branch: QA reads its job description from there, so a pull request cannot weaken its own check.
2. On your computer, install [Claude Code](https://code.claude.com/docs/en/setup) and run `claude setup-token`. Copy the long key. It is often shown on two lines, copy both.
3. In your repository: Settings, "Secrets and variables", "Actions", "New repository secret". Name it `CLAUDE_CODE_OAUTH_TOKEN` and paste the key. Never put it in a file.
4. Optional: a secret `QA_PRIVATE_TERMS` with one word or phrase per line that must never appear in your code, such as a home address. The AI never gets the list.
5. Open a pull request. After a few minutes QA comments on it.

QA runs `npm ci`, `npm run build` and `npm test` if your project has a `package.json`. Without one it only reads the change.

It does not take pictures of your pages or measure speed. carndt.de does that with scripts that fit only its own site.

To check again after changes, convert the pull request to draft and mark it ready.
