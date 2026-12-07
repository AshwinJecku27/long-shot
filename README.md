<div align="center">

<img src="assets/logo.svg" width="88" alt="" />

# LONGSHOT

**The rarer your answer, the brighter you shine.**

A free, open-source daily word game. Seven prompts, one answer each, with points based on how *uncommon* your answer is.
Same puzzle for everyone each day, plus real-time multiplayer.

</div>

---

## ✦ How to play

Every **Daily Sky** has 7 prompts like *“Name a fruit”* or *“Name a word that starts with QU”*. You get 25 seconds per prompt. Type anything that fits, and the rarer it is, the more it scores:

| Rarity | Points | Example for “Name a fruit” |
|---|---|---|
| ⚪ **Spark** | 10 | Apple, Banana |
| 🟢 **Glow** | 30 | Pomegranate, Apricot |
| 🟡 **Flare** | 60 | Lychee, Persimmon |
| 🟣 **Nova** | 85 | Durian, Mangosteen |
| 🌟 **Supernova** | 100 | Cupuaçu, Jabuticaba |

Made a typo? You'll get a **“Did you mean…?”** prompt: press Enter to accept, or keep typing. If an answer isn't on the list you can keep trying until time runs out. After each prompt you see what most people say and the deep cuts you missed. At the end you get a **constellation** of your run to share.

## ✦ Features

- **🌍 Daily Sky:** a new set of 7 prompts every day at midnight UTC, identical for every player. It's generated deterministically from the date, so no server is needed, and it avoids repeating recent prompts.
- **🎉 Star Party (multiplayer):** host a room, share a 4-letter code or invite link, and play live. Everyone answers at once. **If two players give the same answer, both get half points.** It has a lobby with host settings (rounds, timer, prompt mix), a live **🚀 Star Race** leaderboard (every player is a rocket racing toward a planet, with their gap to the leader), round reveals where rockets fly forward, a final podium, emoji reactions and play-again. **Vote kicking:** anyone can start a 30-second vote to remove a player, which passes on a majority of the other players. The host can remove players directly, and removed players can't rejoin. Connections are built to survive real networks: TURN relays for strict NATs and mobile data, heartbeats, automatic reconnects, and seats that keep your score if you refresh or your phone drops Wi-Fi.
- **👤 Accounts:** sign in with Google or a username and password, from any device. Usernames are unique (3–16 characters). Everything is saved to the account: stats, streaks, daily history, XP, achievements, avatars, Blitz best, missions and settings. Guest progress on a device is merged into the account the first time you sign in.
- **🏆 Global leaderboards:** today's Daily Sky, all-time XP and Blitz best, with your rank and percentile ("you beat 82% of players today") and tappable player cards.
- **🎯 Daily missions:** three new missions every day (the same for everyone), each worth XP, plus a bonus for clearing all three.
- **🌍 Public & private lobbies:** hosts name their party and choose who can join. Public parties show up live in the **Open Parties** browser next to the host/join form, so anyone can hop in. Private parties are code-only. Up to 12 players.
- **🚀 Party power-ups & drama:** a 3-2-1 launch before every round, **Boost** (double points) and **Shield** (immune to the matching penalty) once per game, a double-points final round, a +10 speed bonus for the first lock-in, drumroll reveals, emoji avatars and end-of-game awards (Rarest Find, Speed Demon, Big Bang, Mind Meld, Lone Wolf, Lost in Space). Each extra can be toggled in the lobby.
- **⚡ Blitz:** 60 seconds and endless prompts. Each answer builds a combo multiplier (up to ×3) and skipping breaks it. Your personal best is saved.
- **🏅 Progression:** XP from every mode, levels with titles, 24 achievements and 25 unlockable avatars, all on a profile card.
- **📚 Answer bank:** 190+ categories (majors, colleges, movies, rappers, athletes, snacks, restaurant chains and much more) with **47,000+ answers ranked into five rarity tiers**. Tiers blend hand curation with real-world word frequency, so the answers most people think of score low and Nova/Supernova stay genuinely rare, plus a **114,000+ word English dictionary** behind 200+ wordplay prompts (prefixes, suffixes, letter patterns, palindromes and more).
- **✎ Autocorrect that asks first:** typo-tolerant matching that knows keyboard layouts (fat-finger slips cost less), sound-alike spellings (“fillipeens” → Philippines), doubled letters and swapped letters. It offers up to three suggestions and only counts one after you confirm it (you can turn this off in Settings). It also handles plurals, accents, punctuation, articles, aliases (“USA” → United States), abbreviations (“St.” → Saint) and surname matching for people (“Einstein”).
- **📅 Archive:** replay every past Daily Sky.
- **🎯 Practice:** random sets, trivia-only, wordplay-only, topic drills, or any single prompt from the Library.
- **📊 Stats:** streaks, best score, rarity distribution and a trophy case of your rarest finds.
- **🔗 Sharing:** a spoiler-free emoji grid that copies to the clipboard or uses the native share sheet.
- **🎵 Generative soundtrack:** synthesized live in the browser with no audio files. Each part of the game has its own track: dreamy menu pads, a lobby groove, driving round music that builds tension in the final seconds, a shimmering reveal and a victory anthem. Dozens of sound effects too (countdowns, lock-ins, rarity chimes, overtakes, warps, votes). Music and effects toggle separately.
- **✨ Polish:** a parallax starfield with shooting stars and hyperspace jumps between screens, aurora and a ringed planet, glowing animated cards, particle bursts, keyboard-first controls, mobile-first layout, screen-reader announcements, reduced-motion mode, offline support (PWA), and resume-on-reload that keeps your timer honest.

## ✦ Run it locally

It's a static site with no framework. In development it runs straight from the source files. You only need a local web server, because ES modules don't load from `file://`.

```bash
npm install
```

```bash
npm start
```

Then open http://localhost:8080.

To test multiplayer without a network, open two tabs at `http://localhost:8080/?net=local#/party`. One hosts, the other joins with the code.

For the production build (one minified, bundled script and minified CSS in `_site/`), run:

```bash
npm run build
```

## ✦ Deploy (Cloudflare Pages + your own domain)

The repo can stay **private**; only the built, minified site in `_site/` is published.

1. Create a free Cloudflare account. Buy a domain under **Domain Registration** (WHOIS privacy is on by default), or add a domain you already own.
2. **Workers & Pages → Create → Pages → Connect to Git**, pick this repository, then set:
   - Production branch: `main`
   - Build command: `npm run build:all`
   - Build output directory: `_site`
   - Environment variable: `NODE_VERSION` = `22`
3. After the first deploy, open the project's **Custom domains** tab and add your domain (and `www.`).
4. Firebase → **Authentication → Settings → Authorized domains**: add the new domain.
5. Every push to `main` now redeploys automatically.

The site is also deployed to GitHub Pages on every push to `main` (`.github/workflows/pages.yml`).

## ✦ Turn on the AI judge (Cloudflare Workers AI, free tier)

When an answer isn't in the bank, the game can ask an AI model whether it's a real, valid answer (and what it's usually called). It only runs on bank misses for category prompts, verdicts are cached, and anything that fails just falls back to "not on our list".

1. Cloudflare dashboard → **Workers & Pages** → your Pages project → **Settings → Bindings → Add → Workers AI**. Name it `AI`.
2. Redeploy (push to `main`, or **Deployments → Retry deployment**). The function in [`functions/api/judge.js`](functions/api/judge.js) is picked up automatically.
3. Check it: on the deployed site, type a real answer the bank doesn't know. You should see "🤖 approved by the AI judge".

GitHub Pages can't run functions. To use the judge there as well, set `JUDGE_URL` in [`js/config.js`](js/config.js) to your full Cloudflare address, such as `https://your-project.pages.dev/api/judge`. Set it to `''` to turn the judge off.

The free Workers AI allowance is 10,000 neurons a day, which is roughly 700 judge calls a day with no caching. When it runs out, calls fail and the game uses the bank alone until the next day.

## ✦ Turn on accounts (Firebase, free tier)

Accounts, cloud saves and leaderboards use Firebase. Until it's configured, the game runs in guest-only mode and hides the account features.

1. Go to https://console.firebase.google.com, click **Create a project** and follow the steps (Google Analytics is optional).
2. **Build → Authentication → Get started.** Under **Sign-in method**, enable **Email/Password** and **Google**.
3. In **Authentication → Settings → Authorized domains**, add your site's domain.
4. **Build → Firestore Database → Create database.** Choose production mode and any location.
5. In **Firestore → Rules**, replace everything with the contents of [`firestore.rules`](firestore.rules) and click **Publish**.
6. In **Project settings → General → Your apps**, add a **Web app** (the `</>` icon). Copy the `firebaseConfig` values into `js/config.js`:

   ```js
   export const FIREBASE = {
     apiKey: '…',
     authDomain: 'your-project.firebaseapp.com',
     projectId: 'your-project',
     appId: '…',
   };
   ```

7. Commit and push. These values are public identifiers, not secrets: the rules file controls who can read and write what.

Username/password accounts never ask for an email. To test the whole account flow offline, add `?net=local` to the URL. That uses a built-in fake backend in your browser.

## ✦ Adding or editing answers

The answer bank is plain text in [`bank/`](bank). Each category looks like this:

```text
@fruit | Name a fruit | food
1 apple, banana, orange, strawberry
2 pear, peach, kiwi/kiwifruit
3 lychee/litchi, persimmon
4 durian, mangosteen
5 cupuacu, jabuticaba
```

- `@id | prompt | group`, where the group is one of `food`, `animals`, `geo`, `science`, `culture`, `everyday`.
- Lines start with a rarity tier from `1` (everyone says it) to `5` (one in a million).
- `/` separates accepted spellings. The first one is what's displayed.
- Matching ignores case, accents, punctuation, a leading “the”, and plurals.
- `/` also works for nicknames. To add other names to an answer that already exists, use `= answer / other name` lines in a `+@id` block (see [`bank/zz-aliases.txt`](bank/zz-aliases.txt)). `+@id` blocks add answers to a category defined elsewhere.
- [`bank/zz-opendata.txt`](bank/zz-opendata.txt) is generated by [`scripts/gen-opendata.mjs`](scripts/gen-opendata.mjs) from open data packages (cities, countries, Pokémon, superheroes, dog breeds, dinosaurs, languages and more). Hand-written entries always win.
- Add `| since YYYY-MM-DD` after the group to keep a **new** category out of Daily Skies before that date, so puzzles people have already played never change.

Rebuild and test after editing:

```bash
npm run build:data
```

```bash
npm test
```

Changing a category's answers never changes the schedule. Adding a category with a `since` date only affects Daily Skies from that date on.

## ✦ How it works

```
index.html            app shell
css/style.css         all styling (design tokens at the top)
js/app.js             routing, home, practice, archive, library, modals
js/play.js            single-player runs + summary / sharing
js/round.js           prompt input, timer, rarity reveal, constellation
js/party.js           Star Party host logic + multiplayer UI
js/net.js             PeerJS (WebRTC) transport + local test transport
js/engine.js          matching, autocorrect, scoring
js/normalize.js       text normalization + edit distance (shared with Node)
js/daily.js           deterministic daily schedule
js/fx.js, audio.js    starfield, particles, synthesized sound
scripts/build-data.mjs  bank/*.txt + SCOWL word list → data/*.json
```

**Multiplayer** is peer-to-peer. The host's browser is the authoritative game server (it validates answers, runs the timer and keeps score). Guests connect directly over WebRTC via [PeerJS](https://peerjs.com), whose free public broker is only used for the initial handshake. When a direct path is impossible (corporate Wi-Fi, some mobile carriers), traffic falls back to a TURN relay. You don't need to run any backend. The host is the server, so the host should keep the tab open. The game asks the browser to keep the screen awake.

**Daily puzzles** are a pure function of the UTC date: each prompt is ranked by a hash of `date + promptId`, with constraints for variety (at most two prompts from one topic, exactly one wordplay prompt, none from the previous 10 days).

## ✦ Credits & licenses

- Code: [MIT](LICENSE).
- Dictionary: derived from [SCOWL](http://wordlist.aspell.net/) via [`wordlist-english`](https://www.npmjs.com/package/wordlist-english) (see [`data/WORDLIST-LICENSE.txt`](data/WORDLIST-LICENSE.txt)).
- Long-tail answers: [world-countries](https://github.com/mledoze/countries) (ODbL), [all-the-cities](https://github.com/zeke/all-the-cities) (GeoNames, CC BY 4.0), [linguist-languages](https://github.com/ikatyang/linguist-languages) (MIT), and other MIT/ISC data packages listed in `scripts/gen-opendata.mjs`.
- Multiplayer: [PeerJS](https://github.com/peers/peerjs) (MIT), vendored in `vendor/`.
- Fonts: Inter and Space Grotesk (SIL Open Font License) via Google Fonts.
