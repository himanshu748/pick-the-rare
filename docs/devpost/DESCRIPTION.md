# Pick the Rare

**Tagline:** Four answers, one sealed choice, zero live counts—guess what fewest Redditors will pick and find out at midnight UTC.

## Inspiration

Reddit polls usually reward consensus: everyone sees the leading bar and piles on. Pick the Rare flips that instinct inside out into a daily game of second- and third-order mind reading—the Minority Game rebuilt for a subreddit. If an answer looks *too* obviously obscure, half the thread will pick it to be clever and ruin its rarity. One great question sparks a full day of friendly paranoia, and midnight turns the whole subreddit into a single shared reveal.

## What it does

- **One sealed dilemma every day:** Open today's Interactive Post, read the four-answer question, and pick the option you think the **fewest** Redditors will choose. Once you pick, an optional bonus prompt invites you to also call the **most popular** answer for **+5.00** bonus points—combining contrarian instinct with reading the mainstream.
- **Strictly sealed until UTC midnight:** Locking your choice writes an immutable receipt and displays a blurred sealed-ballot card with a live countdown. Zero vote counts or percentages ever leave the server before finalization, eliminating bandwagon bias.
- **Dramatic next-day reveal & dual streaks:** After midnight UTC (once at least 10 players have participated so scores are meaningful), the post flips into the reveal: percentage-and-count bar charts highlighting the rarest winner, your integer rarity score (`100 × (1 − share)` plus prediction bonus), field percentile, a **Play streak** (with one grace miss per rolling week), a **Contrarian streak** for consecutive rarest hits, weekly league standings, opt-in streak flair, and a spoiler-free copyable share summary.
- **Example reveal on the post itself:** The post's first screen has a "See an example reveal" link. It opens a read-only sample round, clearly labelled **"Example, not real votes"**, with the 2×2 answer cards, percentage bars and the RAREST badge, so you can see what the midnight payoff looks like before you vote. It sends nothing to the server and does not touch any real round, score or streak.
- **Community-written question pipeline:** Right inside any round, players can support candidates on next week's hidden-tally community ballot or submit their own four-option questions with live validation (`draftIssues`), feeding a built-in moderator approval queue and weekly tier scheduler (easiest Monday → trickiest Sunday).

## How we built it

- **Strict sealed-ballot Redis backend (`src/server/`):** Built on Devvit Web, Hono, and Devvit Redis. Each pick commits inside a watched Redis transaction so double-taps return the original receipt cleanly. A minute-granularity scheduler closes the UTC gate *before* aggregating counts, then runs idempotent projection passes (with applied/projected markers so retries never double-score) to update personal results, daily leaderboards, weekly leagues, and dual streaks.
- **Deterministic shared rules (`src/shared/`):** Pure TypeScript modules verify question schemas, Monday–Sunday difficulty tiers, integer-math rarity scoring, low-turnout thresholds, and rolling grace streaks—backed by automated Vitest suites covering every state transition.
- **Editorial React client (`src/client/`):** Lightweight inline splash (`splash.html`) with daily visual motifs and an expanded game view (`game.html`) featuring responsive 2×2 choice cards, keyboard shortcuts (`1`–`4`, `Enter`), Web Audio click feedback, lazy-loaded community ballot tools, and copy-only Devvit-compliant sharing.

## Challenges we ran into

- **Preventing leaked counts or double-scored projections:** In a game where knowing the partial tally breaks the entire mechanic, the server guarantees that open-state endpoints never read or serialize vote counters, and finalization follows a strict gate-close → aggregate → idempotent-project pipeline.
- **Protecting score integrity at low turnout:** With 2 or 3 votes, a single pick jumps from 0% to 50% and destroys weekly league fairness. Enforcing a clean 10-player competitive threshold while still honoring participation keeps leagues fair when a community is just starting out.
- **Curating community questions safely:** Opening question authoring to any Redditor requires guardrails against URLs, duplicate answers, spam, or off-tier difficulty. We paired instant client/server validation with daily per-user submission limits, withdrawal controls, a hidden-tally weekly support ballot, and native Devvit moderator review forms.

## Accomplishments that we're proud of

- **A genuinely Reddit-native social dynamic:** Every mechanic—reading how *this specific subreddit* thinks, debating the reveal in comments, voting on next week's community ballot, and chasing a Contrarian streak—exists because the game lives directly inside Reddit's community feed.
- **Complete moderator & ops toolkit:** Nine native moderator post/subreddit actions (`Open playtest round`, `Skip`, `Regenerate`, `Inspect`, `Adopt`, `Backfill`, `Review question queue`, `Reschedule this week`, `Check question bank`) plus strict automated tests for transactions, cutoffs, and community scheduling.

## What's next for Pick the Rare

- **Human-written production questions:** Replace the 60 placeholder records in the production bank with human-authored questions across all seven difficulty tiers.
- **Hand-authored seasonal question packs:** Curate themed weekly arcs (cities, food dilemmas, sci-fi catches) alongside top-voted community submissions.
- **Subreddit "crowd personality" recaps:** Weekly Sunday summaries showing the wildest consensus swings and biggest contrarian upsets across the week.

## About the questions (plain facts)

- **Production seeds:** `content/seed_questions.json` has 60 records. All 60 are placeholder TODOs that are not approved, so **0 production seeds are playable** today (`npm run bank:check` reports Playable: 0, Rejected: 60).
- **Demo questions:** The rounds on r/pick_the_rare_dev use a separate playtest bank, `content/playtest_questions.json`. It has 25 questions, and every one is labelled in the code as an **"AI-assisted playtest draft"**. They are drafts, not human-authored, and run only in the demo subreddit. They have not been approved for production.
- **Turnout:** A full scored reveal needs at least 10 players in a round. A multiplayer scored reveal on the live post has not been verified yet; below 10 players the post shows "Too few players today." The example reveal above exists so you can see the result screen anyway.

## Built with

`devvit` `devvit-web` `react` `typescript` `hono` `redis` `vite` `vitest`

## Links

- **Play today's question:** https://www.reddit.com/r/pick_the_rare_dev/comments/1ydvwcz/day_17_which_direction_do_you_walk_in_a_city_you/
- **Demo subreddit:** https://www.reddit.com/r/pick_the_rare_dev/
- **Devvit app listing:** https://developers.reddit.com/apps/pick-the-rare
- **Local walkthrough video:** https://youtu.be/AJ5ZlrWMJLw
- **Repository:** https://github.com/himanshu748/pick-the-rare
- **Devpost:** https://devpost.com/software/pick-the-rare
