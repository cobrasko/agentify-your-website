---
name: design-review
description: Judges how a website looks and works on a phone and a desktop, from pictures of the finished pages. Used by whoever builds the page and whoever checks it.
---

# Design review

The Developer here has no pictures and cannot run the site. Apply these rules to the code and say what you could not look at.

Judge what a first-time visitor sees, in the pictures and not in the code. Start with the phone.

The taste behind these rules is mine: calm, little at once, one font for headings and one for text and one moment per page that people remember. Replace it with yours.

## How to look

1. Look at the screens of a page in order, the way someone scrolls. Say in one sentence what you understand after the first screen. If that takes effort, it is a finding.
2. Look at the strips of what moves. Read them from left to right as a story: what changes, what is it for and what does a visitor see who arrives in the middle?
3. Check the measured text styles and small targets. Numbers settle what the eye only suspects.
4. Compare with the other pages. The same thing should look the same everywhere.

## What to check

### Understanding

- The most important thing on each screen is seen first. There is one main button per screen, not several of equal weight.
- Each section makes one point. If two things compete, name the one that should go.
- Labels say what happens. Nobody has to know the project to understand them.

### Consistency

- Headings, body text and small text each have one size on a page, taken from the shared variables. A size or font that appears once needs a reason.
- The accent color means one thing: this is active, or this is the way forward. Other colors only show a status, like a traffic light and always have a word next to them.
- Distances between sections match and edges line up.

### On a phone

- Text is at least 16px, notes at least 14px.
- Targets are at least 44px high, with room between them.
- A picture and the controls that belong to it fit on one screen. Count on about 660px of height, because the browser takes the rest.
- Nothing depends on hovering.
- Nothing is cut off, overlaps, or leaves a gap that looks like something failed to load.

### Motion

- Every animation has a job: it explains, shows a state, or answers a tap. One larger moment per page may simply be beautiful.
- One thing moves at a time.
- Answers to a tap take 100 to 300 milliseconds. Things arrive quickly and slow down at the end. An explanation may take longer, but each step stays long enough to read.
- If an animation waits for the visitor, the invitation and the button are visible at that moment.
- The page makes sense when the animation is paused and to someone who sees only one frame of it.

### Memory and data

- Name the moment people would tell a friend about. If a homepage has none, say so.
- Real numbers are easy to find and large enough to matter. A row of empty values is worse than one real number.

## What counts as a finding

A finding names the screen, what a visitor sees there, what goes wrong for them and the smallest change that helps. "I would prefer" is no finding. Neither is a general rule that does no harm here.

- **Blocker:** something cannot be read, reached or understood, or content is cut off or covered.
- **Note:** it works, but it confuses, distracts, or breaks a rule above.

Give at most three notes on design, the most important first. Say it plainly if the page is good. Do not soften a finding because an agent built the page: whoever builds something tends to like it.

## Sources

Put together from these, in our own words:

- [Web Interface Guidelines](https://vercel.com/design/guidelines) by Vercel: targets, layout, forms, motion
- [Emil Kowalski's design engineering skill](https://emilkowal.ski/skill): when something should move and for how long
- [Design review agent](https://github.com/OneRedOak/claude-code-workflows) by OneRedOak: reviewing the running page, findings by severity
- [Harness design](https://www.anthropic.com/engineering/harness-design-long-running-apps) by Anthropic: why the reviewer should not be the builder
