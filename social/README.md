# Automatic social posting

`plan.json` holds every post from 1 January to 31 May 2027. An hourly GitHub Actions run
(`.github/workflows/social.yml`) sends what is approved and due.

- Instagram, Facebook and Threads go out through Meta's APIs at the first run after their time.
- LinkedIn, Pinterest and X are queued in Buffer up to 7 days ahead (Buffer Free, 10 per channel).
- Medium and CodePen are not automated.

## Control it with `settings.json`

| Setting | Use |
| --- | --- |
| `approvedThrough` | Last approved date, for example `"2027-01-31"`. `null` sends nothing. |
| `skip` | Post ids to leave out, for example `["2027-01-05-x"]`. |
| `pausedPlatforms` | Platforms to stop, for example `["threads"]`. |

A post already queued in Buffer must be changed or removed in Buffer.

## Set up once

1. Buffer Free: connect the LinkedIn Page, Pinterest and X. Create these Pinterest boards first:
   Original Ink Art, Free Calculators, Tools for Artists and Designers, Interactive Learning.
2. Create a Buffer API key that can read the account, create posts and write assets (`assets:write`).
3. In GitHub, Settings > Secrets and variables > Actions, add:
   - Secrets: `META_SYSTEM_TOKEN`, `THREADS_TOKEN`, `THREADS_STORE_KEY` (any long random text), `BUFFER_API_KEY`
   - Variables: `FACEBOOK_PAGE_ID`, `INSTAGRAM_USER_ID`
4. Run the workflow by hand with `check`. It reads every account and posts nothing.
5. Set `approvedThrough`, then run `dry-run` to see what is due.
6. Add the variable `SOCIAL_POSTING` with the value `on`. The hourly run starts only then.
   Set it to `off` to stop everything. Platforms without keys wait.

## Send a test post

The `test` mode publishes `test-post.json` once to the platforms in it and prints the live links.
It does not start the hourly schedule. Give a new test new ids.

## When something goes wrong

A run with a problem fails, so GitHub emails you. The log is `log.json` on the `social-log` branch.

- `failed`: the platform refused it. It is tried 3 times in total.
- `check` or `sending`: the result is unknown, so it is never sent again. Look at the profile. If it is
  missing, delete that entry from the log to send it again within 12 hours of its time.

Posts more than 12 hours late are skipped. Test with `node --test social/publish.test.mjs`.
