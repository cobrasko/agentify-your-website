---
name: readiness-fix
description: Takes one finding of a website readiness check and fixes it, as a code change or as step-by-step clicks for WordPress, Shopify or a site builder. Use after a readiness check or when someone names a problem such as a missing title, unlabelled form or blocked crawler.
---

# Fix one finding

Talk in the user's language and in plain words.

1. Read `readiness-report.md` if it exists, else ask what was found. Take stop findings first. Fix one finding at a time.
2. Find out how the site is changed: code you can read, or a system with an editor.
3. Code: work on a new branch, make the smallest change, show it and let the user decide what goes live.
4. WordPress, Shopify or a builder: look up the system's current documentation and give the clicks with the text to paste. Say that you have not tried them on this site. For a theme change, suggest a copy of the theme or a backup first.
5. Never remove a `noindex` or a robots.txt block without asking: it may be on purpose.
6. Check again with the skill `readiness-check` and say whether the rule passes now.
