# Copycat

Copycat is a free daily browser game about starting trends and catching them early. `prototype.html` in this folder is a working single-page prototype with a simulated crowd. Use it as the reference for how the game plays, then build the real, multiplayer version.

## The game

- Everyone gets the same 3 prompts each day (for example "Name a new colour"). One answer per prompt, 20-second timer.
- Before answering, the player sees a feed of 3 answers other players are spreading right now. They either:
  - **Start**: type their own new answer (risky, but they are at the front of the chain), or
  - **Ride**: tap an answer from the feed (safer; the earlier they join, the better).
- **Score = copycats**: the number of players who join your answer's chain after you, counted for 24 hours from when you answered.

## Scoring rules (do not change without asking)

- **The copy rule:** a copycat only counts when a player saw the answer in their feed and picked it. Typing the same answer without seeing it makes you a co-starter, not a copycat.
- **Co-starters split the credit:** a starter's copycats are divided by the number of players who typed that answer themselves. This makes obvious answers worth almost nothing.
- **Every chain has its own clock:** copycats count for 24 hours from when each player answered, not from midnight. Logging on early gives no advantage.
- **Fair launch:** every new answer is shown in the feed's Fresh slot to a set number of players (about 200 at scale, fewer while the game is small), whatever the time of day.
- **Matching:** lowercase, trim, strip punctuation, collapse spaces. No loose autocorrect: tapping a feed answer is always an exact match.
- **Fair hours:** levels compare a player only with players who answered in the same hour.

## The feed

Three slots per prompt: the answer with the most copycats in the last hour, the fastest-rising answer, and a Fresh answer still in its fair-launch period. Each card shows only the answer, a small graph of its last 3 hours, and one clear status label:

- **Exploding** (pink): taking off right now
- **Gaining** (green): steadily growing
- **Fresh** (blue): brand new
- **Flat** (grey): stopped growing

No other numbers on feed cards.

## Levels

Stray (no copycats), House Cat, Alley Cat, Lynx (top 20%), Panther (top 10%), Tiger (top 5%), Lion (top 1%). Top prize: **Leader of the Pride**, for starting one of the day's biggest chains.

## After answering

A live counter and a 24-hour graph of the player's copycats, plus a parade of cat icons that grows with the score. Players get a notification at milestones and can come back to watch it climb. At the end of the day: their level, a breakdown of the 3 prompts, and a share card they can copy.

## Tech plan

- Next.js web app, mobile first, deployed on Vercel.
- Supabase for the database, sign-in and live updates.
- Core table: submissions (prompt, cleaned-up answer, player, time, started or rode, chain position, whether the answer was seen in the feed).
- Work out the feed once a minute per prompt and cache it, so it costs nothing per player.
- Check every new unique answer once (blocklist, then an AI check) before it can appear in anyone's feed. Add a report button on feed cards.
- One answer per player per prompt. Sign-in is required for rooms and for Leader of the Pride.

## Build order

1. Rebuild the prototype as a Next.js app with the fake crowd, and get the look right.
2. Supabase: save real answers and prompts.
3. Real feed, copy rule and scoring.
4. Results, levels and share card.
5. Sign-in, one answer per person, moderation.
6. Deploy to Vercel.
7. Private rooms (groups of friends playing together), then the public game.

## Design direction

- Night rooftops and cats. Deep plum, hot pink accent, cat eyes in yellow.
- Fredoka for headings, Inter for text.
- Clean and playful: one prompt, one input, big feed cards. Very little text.
- It must look great on a phone first.
