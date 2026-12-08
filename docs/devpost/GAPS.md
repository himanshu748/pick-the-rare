# Pick the Rare — First-30-Seconds UX & Polish Audit

Audit of what a first-time player or reviewer hits in the first 30 seconds of opening Pick the Rare, grounded in the built client (`src/client/splash.tsx`, `src/client/game.tsx`, `src/client/community.tsx`, `src/client/index.css`).

## Fixed on this branch (`hark/devpost-polish`)

1. **Dated typography, single-column choice overflow, and default browser `<meter>` bars (`src/client/index.css`)**
   - *Before:* The entire app rendered in `Verdana, Arial` with 4 tall full-width buttons stacked vertically (pushing the optional prediction and `Lock my choice` CTA below the fold at `1280×800`), an unaligned sound toggle next to the title, and raw unstyled browser `<meter>` bars on the reveal card.
   - *Fix:* Upgraded typography to crisp editorial serif headings + clean system UI sans with letter badge chips (`A`–`D`), laid choices out in a balanced 2×2 desktop grid (`>= 560px`), right-aligned the sound toggle pill, elevated splash/receipt/endcard/league surfaces into warm card containers, and styled `<meter>` bars with cobalt fill + emerald highlight on the winning rarest row.

2. **Bouncing emoji hand overlapping splash text (`src/client/splash.tsx`)**
   - *Before:* `<span className="ghosthand">👆</span>` floated at `top: -30px; right: 18%` directly over the description copy on desktop splash views.
   - *Fix:* Removed the floating emoji and framed the splash copy + CTA inside a crisp `.splash-card`.

3. **Optional prediction prompt never explained the +5.00 bonus (`src/client/game.tsx`)**
   - *Before:* After selecting an answer, players saw `"Optional: which will be most popular?"` with no mention of why they should answer it or how many points it awards.
   - *Fix:* Added a one-line helper beneath the legend (`+5.00 bonus points if you predict the crowd's #1 answer.`) while keeping the exact legend copy intact.

4. **Reveal chart lacked percentages, clear rarest-winner highlight, and hid the payoff below duplicate disabled choice buttons (`src/client/game.tsx`, `src/client/index.css`)**
   - *Before:* Reveal rows displayed only raw vote counts (`5`, `21`, `11`, `11`), did not visually distinguish the winning rarest answer, and still rendered the four disabled answer buttons above the reveal table (pushing the score and streaks below the fold).
   - *Fix:* Hid the redundant disabled choice buttons on eligible (`>= 10`) reveals so the question, crowd distribution, score, and streaks all appear above the fold; displayed `pct% (count)` on each row, highlighted the winning rarest row(s) with `.is-rarest` emerald tinting, and added a crisp `RAREST` badge beside `YOU`.

## Remaining gaps (not shipped here)

### 1. Top remaining gap (and proposal) — Judges and new players cannot see the reveal payoff on day 1 (requires 10+ participants + next-day UTC midnight)

Because Pick the Rare enforces two real game-integrity rules—(a) counts remain strictly sealed until UTC midnight, and (b) competitive scoring unlocks only at 10+ participants—a judge opening today's live post locks one choice, sees a sealed receipt (`C is locked. Come back after midnight UTC`), and even on an archived low-turnout playtest post sees only `"Too few players today"`. They never get to experience the emotional payoff: the crowd distribution chart, rarity score, +5.00 bonus call, Contrarian streak, and weekly league.

**Update (Dec 8):** A smaller version shipped: the splash screen has a "See an example reveal" link that shows a static, read-only sample round labelled "Example, not real votes" (2×2 answers, percentage bars, RAREST badge). It uses no server calls and no real data. The interactive tour below is still only a proposal.

#### Proposed solution (design only — NOT shipped in this PR)

Ship a **Read-Only "See How a Reveal Works" Sample Tour** (plus a pinned showcase post on the demo subreddit), strictly isolated from live round state and scoring:

1. **Client-side interactive preview modal / drawer (`Preview sample reveal` button on the sealed receipt card & splash):**
   - Placed right below the sealed receipt countdown as a clearly labeled secondary button: **"New here? Preview a completed reveal (example round)"**.
   - Opens an interactive 2-step read-only showcase using a dedicated static fixture (clearly badged `EXAMPLE REVEAL · ILLUSTRATIVE 48-PLAYER ROUND` so it can never be mistaken for live data):
     - Lets the judge pick one of 4 answers on a classic example dilemma (not in the active or upcoming question bank), click **Reveal example**, and immediately watch the exact real `<EndCard>` reveal UI animate using the real `score()` function from `src/shared/rules.ts`—showing the percentage bars, `RAREST` badge, live score calculation (`base + 5.00 bonus`), percentile, dual streaks, weekly league preview, and copyable share text.
   - **Zero server mutations, zero Redis writes, zero impact on real rounds or streaks, 100% Devvit-compliant.**
2. **Optional companion on the demo subreddit (`r/pick_the_rare_dev`):**
   - Keep a pinned closed showcase post (or link directly in the Devpost entry to both today's live voting post and the sample reveal walkthrough) while the production question bank (`content/seed_questions.json`) is populated with human-authored questions.
3. **Why this beats lowering the 10-player threshold or faking live votes:**
   - Lowering the live threshold to 1–2 players degrades real scoring math and rewards gaming; seeding fake votes into live Redis would violate fairness and honesty. An explicitly labeled, read-only interactive example using the real `score()` engine gives every judge (and every curious Day 1 Redditor waiting for midnight!) the full aha moment in 15 seconds while keeping live game integrity 100% intact.

### 2. Other remaining gaps

2. **Production question bank (`content/seed_questions.json`) still contains 60 placeholder TODO records (0 playable):** Live rounds on `r/pick_the_rare_dev` currently rely on the labeled 25-question AI-drafted `content/playtest_questions.json` bank. Replacing the 60 placeholder entries with human-authored questions across all 7 difficulty tiers and running `npm run bank:check` is needed before broader subreddit launch.
3. **Keyboard shortcuts (`1`–`4`, `Enter`) don't yet support selecting the optional prediction (`A`–`D`):** After picking an answer with `1`–`4`, keyboard users must Tab to the prediction row instead of pressing `A`/`B`/`C`/`D` or `S` to skip.
4. **No visual feedback after locking a choice while waiting for tomorrow:** Beyond suggesting a community question, adding a one-click **"Browse past reveals"** link to recent closed subreddit posts would keep newly hooked players engaged right after locking their first pick.
