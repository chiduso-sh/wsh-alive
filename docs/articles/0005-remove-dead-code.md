# 0005: Remove the unused client-posts path

**PR:** [#16](https://github.com/chiduso-sh/wsh-alive/pull/16)

## The problem

Two files were dead weight. `lib/posts-client.ts` exported `getAllPostsClient`, a browser-side helper that fetched posts over HTTP, and `app/api/posts/route.ts` was the `GET /api/posts` endpoint it called. Nothing in the app imported the helper or hit the endpoint — the pages all read posts on the server through `lib/posts.ts` directly. They were an early approach that the static, server-rendered design left behind. This is backlog item #4.

## What changes for you

- Nothing visible on the site. No page used either file.
- One fewer dynamic route (`/api/posts`) in the build output, and one fewer public endpoint to think about. The endpoint returned the full post list as JSON to anyone who asked; removing it is a small tidy-up of surface area, not a security fix.
- The backlog in `CLAUDE.md` is trimmed: items that are now done — tests and CI (#1), this cleanup (#4), and the `cross-spawn` audit advisory (#7, cleared by `npm audit fix` in the test PR) — are removed and the rest renumbered.

## Decisions and why

- **Deleted both, not just the helper.** The route existed only to serve the helper. With the helper gone, `/api/posts` had no caller, so it went too. The React analogy: it's like deleting a `useFetchPosts` hook and also the API route it called, once every component has switched to reading the data from a server component instead.
- **Verified by search, not assumption.** I grepped the whole repo for `posts-client`, `getAllPostsClient` and `/api/posts`. The only hits were the files themselves, this PR's bookkeeping, and historical mentions in `CLAUDE.md` and article 0002.
- **Left the 0002 article alone.** Articles are a per-PR record of what was true then; rewriting history isn't the point. Its note that these files had no callers is still accurate for its own PR.

## How it works

Nothing to wire up — this is a deletion. Post data flows one way: `content/posts/*.md` → `lib/posts.ts` (`getAllPosts` / `getPostBySlug`, server-only, `fs` + gray-matter) → the server components that render `/blog`, the category pages and `/blog/[slug]`. The removed files were a parallel, client-side path into the same data that the final design never needed.

## Tests

- `npm run lint`, `npm run typecheck`, `npm test` (64 tests) and `npm run build` all pass.
- The build's route list no longer includes `/api/posts`; the three blog surfaces still prerender.
- The grep described above confirmed no remaining references in code.

## Not in this PR

- Any change to how posts are read or rendered — `lib/posts.ts` is untouched.
- The remaining backlog items (Resend sending domain, self-hosted fonts, the Instagram link, more posts).
