# Why nobody finds your website

For anyone with a website and no developer. It looks for the one main reason why people don't reach you through search and gives you three fixes with text ready to copy.

**Use it once:** copy [agent.md](agent.md) into ChatGPT, Gemini or Claude and answer its three questions.

**Let it check every month, in a chat:** write this above the text: "Do the check once now, then set it up as a scheduled task on the first of every month, with my answers in it." Not every chat or plan can schedule tasks.

**Let it check every month, on GitHub:** [website-check.yml](website-check.yml) reads your homepage, robots.txt and sitemap, asks a model from OpenAI and writes a report into an issue of your own repository. You need a GitHub account and an OpenAI API key with credit on it, which is billed apart from ChatGPT ([how to get one](../../guides/openai-api-key.md)).

1. Create a private repository and tick "Add a README".
2. Under Settings, "Secrets and variables", "Actions", add the secret `OPENAI_API_KEY`.
3. Add a file named `.github/workflows/website-check.yml`, paste the text of [website-check.yml](website-check.yml) and change the four lines near the top.
4. Under "Actions", choose "Website check" and click "Run workflow". The report appears under "Issues".

This GitHub way has been tested with made-up answers only. It has never run with a real key.
