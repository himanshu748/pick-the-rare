# Pick the Rare

A daily Reddit crowd-psychology game: guess the least popular answer.
[Open the current judge post](https://www.reddit.com/r/pick_the_rare_dev/comments/1ydvwcz/day_17_which_direction_do_you_walk_in_a_city_you/).
[Judge proof and limits](PROOF.md).

A daily crowd-psychology game: choose the answer you expect the fewest people to choose, lock once, and return after midnight UTC. The approved specification is in PLAN.md.

Latest live state: Day 16 is open in the playtest subreddit using explicitly labeled AI-assisted playtest content. The live low-turnout gate was verified with two owner-test votes; competitive scoring correctly stayed hidden below ten participants. Players can suggest future community questions in the game; suggestions go to moderator review rather than directly into production. No genuine multiplayer reveal or human-authored production bank exists yet.

[58.5-second local demo](https://youtu.be/AJ5ZlrWMJLw) · [Current judge post](https://www.reddit.com/r/pick_the_rare_dev/comments/1ydvwcz/day_17_which_direction_do_you_walk_in_a_city_you/) · [Devpost submission](https://devpost.com/software/pick-the-rare)

[Open the current judge post](https://www.reddit.com/r/pick_the_rare_dev/comments/1ydvwcz/day_17_which_direction_do_you_walk_in_a_city_you/). From a closed round, select **Open past round**. The app directory listing requires access and shows a permission error when signed out.

## Submission status

Pick the Rare was submitted to Reddit's Game of the Day hackathon on Devpost on 2026-11-30: https://devpost.com/software/pick-the-rare . The demo subreddit https://www.reddit.com/r/pick_the_rare_dev is public. The current test post given to judges is https://www.reddit.com/r/pick_the_rare_dev/comments/1ydvwcz/day_17_which_direction_do_you_walk_in_a_city_you/ . The Devpost entry opts into the Feedback Awards. The app is a private upload and is not published for review.

## How to play

1. Open a round from its Reddit post. Pick the answer you expect the fewest players to choose.
2. Optionally predict the most popular answer for a five-point bonus. Lock your choice once. Reloading shows the sealed receipt.
3. Reopen after midnight UTC. The final distribution and scores appear once at least ten participants have played and the round has finalized. Smaller rounds show participation only.

The 58.5-second local walkthrough covers the splash, optional prediction, sealed receipt, simulated midnight and final scoring. Its on-screen label identifies the simulated Reddit account, votes and Devvit endpoints throughout. The phone-width browser checks cover opening from the splash, low-turnout reveal and signed-out handling. See the [2026-11-30 verification entry](docs/verification.md#2026-11-30-v007-on-rpick_the_rare_dev-private) for what was observed on Reddit.

## How it works

The game implements UTC cutoff rules, integer rarity scoring, ties, low-turnout suppression, content validation and deterministic question scheduling. Run `npm test` to check the rule, round, scoring projection, scheduling and private moderator sample paths locally.

The 60 records in `content/seed_questions.json` are authoring TODOs, deliberately rejected by validation. No production question bank exists yet. A separate one-time AI-assisted sample and a 14-record development bank are labeled as playtest content. Picks and counters are written in one watched Redis transaction; repeated requests return the original receipt. Closing a gate precedes count aggregation, and no count/total/score is returned before a finalized reveal.

Post-cutoff, the scheduler finalizes counts then runs projections: per-user results, the daily leaderboard, weekly league totals, play streaks (one forgiven miss per rolling seven-day window) and the contrarian streak (reset by a loss or a missed eligible day, neutral on skipped or low-turnout days). An applied marker travels with each leaderboard write so retries cannot double-score, and a projected marker closes the day. The enriched view adds percentile, weekly league, streaks, Day N and a next-question countdown.

Sharing is copy-only: players can copy a spoiler-safe result without the app posting a comment. Use **Report an issue** to contact the subreddit moderators. Subscribe and flair are opt-in and fail gracefully. Moderator post menus cover skip, regenerate (open, unvoted rounds only), inspect and post-intent adoption, plus a backfill that finishes projections for a finalized day. Subreddit settings hold the start date and a display timezone; storage and cutoff stay UTC. Analytics sit behind one track() helper on the Journeys endpoints; receipts are expected to be denied until the app is approved.

The [archived sample post](https://www.reddit.com/r/pick_the_rare_dev/comments/1y0ye2w/) previously showed a sealed receipt and a correct one-participant reveal on v0.0.3, as recorded in the verification log. Multi-player scoring on Reddit still needs verification.

## Filling the question bank

No production questions exist yet. `content/seed_questions.json` holds 60 authoring TODO records and must remain unchanged until the owner fills it by hand. To make the live bank playable, edit that JSON, replace the TODO text, set `approved` to true for finished records, then run:

```sh
npm run bank:check
```

The checker reports playable and rejected records, duplicate ids or question text and tier coverage. It exits nonzero until every record is valid and all seven tiers have at least one playable question. After it passes, use the repo's private upload flow and verify the round in the demo subreddit.

`content/playtest_questions.json` is separate. Its questions are labelled `AI-assisted playtest draft` for `r/pick_the_rare_dev` only. Check its count and tier coverage with:

```sh
npm run bank:check -- content/playtest_questions.json
```

Those records are never human-authored seeds and cannot be scheduled outside the playtest subreddit.

## Local browser preview

Run `npm run preview` and open `http://localhost:5190/game.html` or `splash.html`. The command serves the built client with the real API routes over in-memory Redis, a fixed simulated signed-in user and a round scheduled from the playtest-only bank. The page is labelled `Local preview: simulated Reddit data`. It needs no Reddit login and is not part of the Devvit server bundle.

## Owner playtest and judge access

Use Node 24.18 or newer. From this directory, the owner can run:

```sh
npm ci
npm run login
npx devvit whoami
npm run dev -- pick_the_rare_dev
```

If the owner account still receives the previously documented suspension error, use the [Reddit appeal page](https://www.reddit.com/appeal). Follow the [official playtest guide](https://developers.reddit.com/docs/guides/tools/playtest).

The **Open playtest round** moderator action can use the existing one-time labeled sample on `r/pick_the_rare_dev` when no approved question is scheduled. Scheduled rounds use approved human-authored questions. To prepare a judge round, collect a human-authored suggestion from the community panel, approve it with the appropriate tier, and use **Reschedule this week** if the day was empty. Then verify the interactive post from a judge-accessible account and use that permalink for the entry. The [hackathon rules](https://redditgameofday2026.devpost.com/rules) explain public test subreddit and Devvit admin access options.
