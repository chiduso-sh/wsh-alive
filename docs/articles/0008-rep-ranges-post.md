# A workouts post on rep ranges, grounded in PubMed

## The problem

The backlog asked for more posts. The site had three, all written in a confident but unsourced voice ("studies consistently show…"). For a wellness blog that doubles as a portfolio piece, a post that actually cites the research it leans on is both more credible and more useful. The chosen topic: the gap between *can* and *should* in rep selection. You can build muscle at almost any load, so why train heavy at all? Because muscle is only one of the tissues you're training, and tendons and bone keep a different scorecard.

## What changes for you

One new post, `content/posts/rep-ranges-why-heavy-still-matters.md`, in the **workouts** category. It's live on the home feed, the `/workouts` page, the blog index, the sitemap, and the assistant's `get_posts` tool — all of which read from the same `content/posts` directory, so nothing else had to change for the post to appear everywhere. It's the first post on the site that cites sources, with inline DOI links to each study.

## The decisions and why

- **Evidence over assertion.** Every claim is tied to a real paper pulled from PubMed, not a vague "studies show." Five studies anchor the piece: load-vs-hypertrophy ([Schoenfeld 2017](https://doi.org/10.1519/JSC.0000000000002200)), proximity-to-failure dose-response ([Robinson 2024](https://doi.org/10.1007/s40279-024-02069-2)), perceived discomfort by load ([Loenneke 2015](https://doi.org/10.1080/02640414.2014.992036)), tendon stiffness from heavy training ([Centner 2019](https://doi.org/10.1152/japplphysiol.00602.2019)), and the LIFTMOR bone-density trial ([Watson 2018](https://doi.org/10.1002/jbmr.3284)).
- **Honest framing.** The muscle-growth-is-load-independent finding is real and stated plainly — the post doesn't strawman it. The argument for heavy work rests on the things light reps genuinely can't match: strength, tendon stiffness, bone density, and less fatigue per working set.
- **DOI links, by requirement and by design.** PubMed's terms require attribution and DOI links when citing its articles. That requirement happens to make the post better, so the links stay inline rather than hidden in a footnote.
- **No new frontmatter fields or schema changes.** The post uses the existing validated frontmatter (`title`, `excerpt`, `category`, `date`, `readTime`). Cover images are still backlog item 3.

## How it works

Nothing new in the plumbing. `lib/posts.ts` reads the markdown, validates the frontmatter with zod, and fails the build on a bad post — so the fact that `npm run build` passed is itself the guarantee the post is well-formed and the slug is valid. In React terms: the content directory is the single source of truth, and every surface (feed, category page, sitemap, assistant tool) is a derived view that re-renders from it at build time. Add a file, every view updates.

## The tests

No unit tests were added — this is content, not logic, and the existing build-time zod validation is the test that matters here. Verification was manual: `npm run build` (the post prerendered as static HTML, slug accepted), then a production preview where all five DOI links resolved to the correct `doi.org` targets and the prose, emphasis, and headings styled correctly.

## What's not in this PR

- Cover images (backlog item 3) — the post ships text-only, like the existing three.
- No changes to categories, the assistant, or any shared code.
- The other backlog items (Resend domain, Instagram link) are untouched.
