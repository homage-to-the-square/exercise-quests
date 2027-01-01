# Daily quest

A fitness game: daily quests for home or the gym, a skill tree with questlines you choose, animated guides, a lift log, and week / month / year comparisons. Plain HTML, CSS and JavaScript with no build step.

Try it right away by opening `index.html` in a browser. Without the steps below, data stays in that one browser.

## 1. Create the database (Supabase, free)

1. Sign up at https://supabase.com and create a project.
2. Open **SQL Editor**, paste all of `schema.sql`, and press **Run**.
3. Open **Authentication > Users**, choose **Add user**, enter your email and a strong password, and tick the option to auto-confirm. This is your app login.
4. In the **Authentication** settings, turn off new user sign-ups, so nobody else can make an account.
5. In the project's **API settings**, copy the **Project URL** and the **publishable** key (older projects call it `anon`). Paste both into `config.js`.

The publishable key is designed to be public: `schema.sql` lets a signed-in user reach only their own rows. **Never** put the `secret` or `service_role` key in this project.

## 2. Put it online (GitHub Pages, free)

1. In the repository, open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`.
2. After a minute or two, your app is at `https://homage-to-the-square.github.io/exercise-quests/`.
3. On your phone, open that address and use **Add to Home Screen**.

The code is public. Your workouts, chosen questlines and settings are not, because they live in Supabase and your browser.

## Good to know

- Free Supabase projects pause after a stretch without use (about a week). You can resume from their dashboard, and your devices keep a local copy.
- Changes save on the device first and sync when online. If two devices change the same thing, the newest edit wins.
- Export CSVs from Progress now and then as a backup.
- Skill tree targets are in `tree.js` (calisthenics) and `milestones.js` (strength, cardio, yoga, power and events). They are rules of thumb, so edit them freely. The typical weeks behind the ETAs are in `eta.js`. New guides go in `exercises.js`, yoga moves in `yoga.js`, and moves with weights or machines in `gym.js`. The second camera angle of the animations is worked out in `view.js`, where `WIDE` sets how far apart hands and feet are. Setup can switch it off.

## Files

`exercises.js`, `skills.js`, `gym.js`, `yoga.js`, `hyrox.js`, `looks.js`, `power.js` content · `subs.js` moves you skip and their substitutes · `often.js` how many times a week each move may come up · `figure.js` animated coach · `view.js` its second angle · `store.js` saving and syncing · `tree.js` calisthenics tree and tree page · `milestones.js` strength, cardio, yoga, power and events trees · `eta.js` ETAs · `warmup.js` warm-ups · `lifts.js` lift log, comparisons · `app.js` everything else · `vendor/supabase.js` Supabase client 2.121.0 (MIT)
