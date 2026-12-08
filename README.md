# Pick the Rare

A daily Reddit crowd-psychology game: guess the answer fewest players will pick, seal your choice, and see if you outsmarted the hive mind at midnight UTC.

[Play today's question on Reddit](https://www.reddit.com/r/pick_the_rare_dev/comments/1ydvwcz/day_17_which_direction_do_you_walk_in_a_city_you/) ·
[Demo subreddit](https://www.reddit.com/r/pick_the_rare_dev/) ·
[Local walkthrough video](https://youtu.be/AJ5ZlrWMJLw) ·
[Devpost](https://devpost.com/software/pick-the-rare) ·
[Devvit app listing](https://developers.reddit.com/apps/pick-the-rare)

<img src="docs/devpost/thumbnail.png" width="640" alt="Pick the Rare reveal screen showing the crowd vote distribution, rarest winning choice, rarity score, and contrarian streak">

## How a round plays

1. **Open today's post** on [r/pick_the_rare_dev](https://www.reddit.com/r/pick_the_rare_dev/comments/1ydvwcz/day_17_which_direction_do_you_walk_in_a_city_you/) and tap **Open the question** (on closed posts, select **Open past round** or jump straight to today's live round).
2. **Outthink the crowd:** Four answers appear—pick the one you expect the **fewest** Redditors to choose (keys `1`–`4` or tap). Optionally predict which answer will be the **most popular** for a **+5.00** point bonus, then **Lock my choice**.
3. **Wait for midnight UTC:** Vote totals stay completely sealed until the UTC cutoff—no live counts, no bandwagoning. Reloading always returns your sealed receipt.
4. **Return for the reveal:** Once the day finalizes (with at least 10 participants for competitive scoring), see the full vote breakdown, your rarity score (`100 × (1 − your_answer_share)` plus any prediction bonus), your percentile, your **Play** and **Contrarian** streaks, and the weekly league standings. Copy a spoiler-free result to share in the comments.
5. **Shape next week's questions:** Inside any post, vote on next week's community question ballot or submit your own four-answer dilemma to the moderator review queue.

## Try it locally

Requires Node.js 24.18 or newer:

```sh
npm ci && npm run preview
```

Open `http://localhost:5190/splash.html` or `http://localhost:5190/game.html` to play a full local round over in-memory Redis with the real Devvit API routes (no Reddit login required).

## Under the hood

- **Architecture:** Devvit Web Interactive Post with a React + TypeScript client (`src/client/`) and Hono + Devvit Redis backend (`src/server/`). Picks and counters commit in a single watched Redis transaction so duplicate requests always return the original receipt, and closing the UTC gate strictly precedes tally aggregation so no live counts can ever leak before finalization.
- **Scoring, leagues & streaks:** Pure shared rules (`src/shared/rules.ts`, `src/shared/streak.ts`) handle integer rarity scoring, ties, low-turnout suppression (`< 10` players shows participation only), idempotent daily/weekly league projections, play streaks (with one forgiven miss per rolling 7-day window), and contrarian streaks (consecutive rarest picks, neutral on skipped or low-turnout days). Sharing is copy-only; subscribe and streak flair are opt-in and fail gracefully.
- **Content banks & moderator tools:** `content/seed_questions.json` holds 60 placeholder authoring records intentionally rejected by validation until replaced by hand (`npm run bank:check`); `content/playtest_questions.json` holds labeled playtest questions scoped strictly to `r/pick_the_rare_dev` (`npm run bank:check -- content/playtest_questions.json`). Moderator post menus cover **Open playtest round**, **Skip**, **Regenerate**, **Inspect**, **Adopt**, **Backfill**, **Review question queue**, **Reschedule this week**, and **Check question bank**.
- **Verification & links:** Exact live Reddit logs, low-turnout checks, and caveats live in [PROOF.md](PROOF.md) and the [verification record](docs/verification.md#2026-11-30-v007-on-rpick_the_rare_dev-private) (including the [archived sample post](https://www.reddit.com/r/pick_the_rare_dev/comments/1y0ye2w/)). For owner playtest setup see the [official Devvit playtest guide](https://developers.reddit.com/docs/guides/tools/playtest), [hackathon rules](https://redditgameofday2026.devpost.com/rules), and `npm test` (`vitest run`).

## License

MIT © Himanshu Kumar ([LICENSE](LICENSE)). The project started from the Reddit Devvit template; that template's BSD-3-Clause notice is kept in [LICENSE-devvit-template.md](LICENSE-devvit-template.md).
