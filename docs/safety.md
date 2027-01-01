# Safety

Agents in GitHub Actions read text that other people wrote and they run next to your key. This kit starts careful:

- Pull requests from forks are not reviewed, so strangers cannot spend your usage or talk to the agent.
- The job that runs the code of a pull request has no secrets.
- The job with the AI can only read. It has no shell, no web access and no write access.
- A separate job without AI writes the comment.
- Text in a pull request is material to check, never an instruction.

The other five agents are off until you switch them on. Developer and Growth write files, so for them:

- The job with the AI still cannot write to GitHub and has no shell. It hands over a patch.
- A separate job without AI checks the patch and opens a pull request. It never merges.
- Changes to workflows, job descriptions, scripts and package files are refused. Growth may only write text files in the folders you name.
- The Developer only builds an issue on which the repository owner set the label `approved`.
- Only text from the owner and from your own agents reaches them as part of a task. What Growth finds on the web is material.
- QA then runs the code the Developer wrote, in a job without secrets.

No setup is completely safe against text that tries to steer an AI. So:

- Start in a private repository.
- Let only people you trust push branches.
- Keep the merge button to yourself and read the change before you use it.
- Think before you give an agent more rights than it has here.
