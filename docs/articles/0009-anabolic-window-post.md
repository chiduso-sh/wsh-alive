# A nutrition post debunking the anabolic-window myth

## The problem

The "anabolic window" — the belief that you must get protein in within ~30–60 minutes of training or forfeit your gains — is one of the most persistent myths in fitness, and it drives real anxiety. It's also contradicted by the evidence once you control for the obvious confounder. A debunk post is a natural companion to the rep-ranges piece (PR #19): same evidence-first, myth-busting voice, same category of "the headline is only half the story."

## What changes for you

A second new post, `content/posts/the-anabolic-window-myth.md`, in the **nutrition** category. Like the rep-ranges post, it cites its sources with inline DOI links and carries the standard educational disclaimer. It's the second sourced post on the site, reinforcing the shift from "studies show…" to "here's the study."

## The decisions and why

- **Lead with the confounder, not the conclusion.** The post's spine is *why* the myth looked true: people who took a post-workout shake were usually just eating more protein overall. Once daily total is matched, the timing effect disappears. That's more convincing than flatly asserting "it's a myth."
- **Replace the myth with a usable number.** Debunking without a replacement leaves the reader adrift, so the post pivots to the actionable target — ~1.6 g/kg/day as the evidence-backed point of diminishing returns.
- **Keep the caveats honest.** Timing isn't *literally* irrelevant — training fasted, or very long gaps between feedings, are edge cases where getting protein sooner is sensible. Stating this keeps the post from overcorrecting into a new myth, and pre-empts the "well actually" reply.
- **Two sources, deliberately chosen.** The timing meta-analysis ([Schoenfeld, Aragon & Krieger 2013](https://doi.org/10.1186/1550-2783-10-53)) is the direct debunk; the supplementation meta-regression ([Morton 2018](https://doi.org/10.1136/bjsports-2017-097608)) supplies the "what to do instead" number. Both are large, peer-reviewed meta-analyses, not single studies.

## How it works

No code changes — identical plumbing to any other post. `lib/posts.ts` validates the frontmatter with zod at build time and fails the build on anything malformed, so a green `npm run build` is the guarantee the post is well-formed and the slug is valid. Every surface that lists posts (home feed, `/nutrition` category page, blog index, sitemap, the assistant's `get_posts` tool) is a build-time derived view of the `content/posts` directory, so adding the one file makes the post appear everywhere at once.

## The tests

No unit tests — this is content, and the build-time zod validation is the relevant gate. Verified manually: `npm run build` (post prerendered as static HTML, slug accepted), then a production preview confirming both DOI links resolve to the correct `doi.org` targets and the prose renders correctly.

## What's not in this PR

- Cover images (backlog item 3) — text-only, like the rest.
- No changes to categories, the assistant, or any shared code.
- This PR is stacked on #19 (rep-ranges): it branches from `feat/post-rep-ranges` so the article index stays in order. Retarget it to `main` before merging, or merge #19 first.
