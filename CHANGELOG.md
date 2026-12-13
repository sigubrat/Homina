# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.26.0]

Some of you told me that `/relative-performance` can feel a bit harsh, especially in guilds with a big gap between the newest and the strongest players, where half the chart ends up red. So here's a second take on it. The original stays as is, so use whichever one suits your guild, and I'll keep an eye on which one gets used.

### Added

- `/relative-performance-spread` is a new version of `/relative-performance`. Same numbers and same options, but presented differently:
  - Bars are coloured by quarter of the guild instead of red/orange/purple tiers, and the chart shows both the guild average and the guild median
  - A shaded band shows where the middle 50% of your members sit
  - A new **Guild spread** number shows how many times harder your top quarter hits than your bottom quarter, plus whether that gap closed or widened since last season. Watch it go down as your guild levels up!
  - "Potential for improvement" is replaced by **Biggest climbers**: the members who improved the most since last season
- `/schedule relative-performance-spread` is available too, so you can have it posted automatically

## [1.25.2]

### Fixed

- The CSV export from `/member-stats-per-season` now includes Custodes, Battlesuit and Lavstodes columns, so it finally matches what the embeds show. Heads up if you have spreadsheets reading the old file: the columns have shifted around a bit

## [1.25.1]

### Fixed

- The player suggestions in `/set-player-token`, `/set-player-nickname`, `/clear-player-token` and `/clear-player-nickname` should now load more reliably instead of sometimes coming up empty

## [1.25.0]

### Changed

- Meta team configs now adds alternatives for required characters, meaning it's required to have either x Or Y in the team for it to count
- Lhykis is added as a lynchpin of the battlesuits team, as a better alternative to Eldryon. Eldryon will remain in the config for now as few have been able to unlock the little spider.
- The battlesuits team now accepts anuphet as an alternative to Actus
- Roswitha is now listed as a valid alternative to Trajann is Laviscus comp due to her niche use against psyker bosses

## [1.24.1]

To fix some of the time drift in scheduled commands I've increased the limits that are intended to stop (mostly) discord from throwing a hissy fit about rate limits. Fingers crossed it alleviates some of the issues reported.

### Changed

- Increased number of scheduled commands firing at once quite significantly

## [1.24.0]

### Added

- Added missing Lavstodes display in `/member-stats-per-season` command

## [1.23.0]

This patch updates the meta team config to better represent the current picture of the meta teams. I've also added a little raffle code you can use in the anniversary raffle over at the bottom of https://tacticusgame.com/. You can find the raffle code at the bottom of all commands or over at https://hominabot.com

### Added

- Added support for a new meta team: Lavstodes.
- Added new character data required for Lavstodes team detection and reporting.
- Added introduction of mythic 3 bosses as a game event displayed in relevant graphs

### Changed

- Updated meta team detection to classify Lavstodes lineups (including lynchpin-based validation).
- Updated team distribution and damage calculations to include Lavstodes in summaries and percentages.
- Updated charts and visual breakdowns to display Lavstodes usage and damage alongside other meta teams.

## [1.22.0]

Summer vacay is over and I'm back with another update. This version aims to upgrade to the scheduling system with more commands, smarter timing, and a new way to get your end-of-season summary delivered automatically.
I also hope this code can help alleviate the crippling pain of another summer holiday coming to or nearing an end: HOMINAUGUST

### Added

- **End-of-season scheduling!** You can now set any schedulable command to run once at the end of each guild raid season (Tuesday 10:00 UTC) instead of on a fixed interval. Just set `end-of-season` to true when creating a schedule.
- **6 new schedulable commands:** `/schedule season-by-rarity`, `/schedule best-comps`, `/schedule relative-performance`, `/schedule season-achievements`, `/schedule season-tokens`, and `/schedule member-stats-per-season`. You can now automate most of the popular guild raid reports.
- Scheduled commands are now automatically paused between seasons (Tuesday 10:00 UTC → Wednesday 10:00 UTC) so you don't get posts with incomplete data during the off-period. End-of-season schedules still fire at the correct time.

### Fixed

- Fixed an issue where scheduled commands could slowly drift away from their intended time slot after each run.

## [1.21.2]

A small quality-of-life follow-up to `/schedule` based on your feedback.

### Added

- New optional `start-hour` option on every `/schedule` subcommand. Pick the hour of day (in UTC, from `00:00 UTC` through `23:00 UTC`) at which the first post should go out — no more being forced to start right now and drift from there. If the chosen hour has already passed today, the first post goes out at that hour tomorrow.
- If you skip `start-hour`, the schedule keeps working exactly like before (first post fires one interval from now).

## [1.21.1]

A follow-up patch to the `/schedule` early-access release based on your feedback.

### Added

- You can now schedule the same command more than once in the same channel as long as each schedule uses different options — for example one `/schedule season-participation` for `Mythic` and another for `Legendary+`.
- New `/schedule update-token` subcommand. If a schedule stops working because your API token is no longer valid, update your token with `/register` and then run `/schedule update-token` to resume all your paused schedules.
- If a schedule gets paused because your token stopped working, you'll now get a DM with clear instructions on how to get it running again.
- If you delete your account with `/delete`, your schedules will automatically be handed off to another registered guild member so the guild's automations keep running. If no one else in the guild is registered, the schedules are removed.

### Changed

- `/schedule season-participation` now only asks for `rarity`. The `season` and `average-method` options have been removed to keep the recurring post simple and consistent.

## [1.21.0]

After multiple requests I can now happily announce that the feature 'automatic command usage' is available in a sort of early-access. Initially it will feature two of the most commonly used commands: `/gr-availability` and `/season-participation` but more can be added later so reach out in the support discord server regarding what commands you want to see.

Also, Norway made it to quarter finals in the world cup for the first time so let's celebrate our MVP goalkeeper Nyland with this little code: NYLANDMVP

### Added

- Added `/schedule` command that lets you automate command usage in your discord server
- `/schedule` comes with multiple subcommands that lets you manage your scheduled commands:
  - `/schedule gr-availability/season-participation` - Schedule the `/gr-availability` or `/season-participation` command to run automatically every N hours in a specific channel
  - `/schedule list` displays all scheduled commands
  - `/schedule remove` select a scheduled command to remove
  - `/schedule test` instantly 'fire' the scheduled commands to see what it looks like without having to wait 1 hour
  - A scheduled command can only be scheduled for 1 channel at once
  - Only users with the 'ManageGuild' permission in the discord server have access to the schedule commands

## [1.20.0]

### Added

- Added lion to the boss configs and corresponding discord emoji

### Removed

- Removed all features related to the guild raid boss configs as they were stale and provided little to no value

### Fixed

- Fixed Screamer Killer's emoji not being displayed

## [1.19.0]

Today Homina celebrates reaching the milestone of 200+ registered guilds—or 6 000+ players. This project would not have gotten where it is if it wasn't from the constant feedback and support from its users, such as the request of the command `/gr-time-used` under the new name `/time-per-boss`. The command is back with a cleaner UI and more precise calculations. To celebrate the milestone of 6k+ players I've uploaded another code for you on https://hominabot.com

### Added

- **New command!** `/time-per-boss` — See how long it takes your guild to kill each boss in a season, displayed in chronological kill order per loop cycle.
  - Shows total time from first sideboss attack to boss kill, with boss-only time in parentheses when sidebosses are present.
  - Sideboss breakdown listed below each boss.
  - Loop totals shown for Legendary+ rarity; pass totals for other rarities.
  - Required parameter: `rarity` — filter by rarity.
  - Optional parameter: `season` — defaults to the current season.
  - Time calculation now uses `completedOn` of the last attack minus `startedOn` of the first for more accurate kill durations.

### Fixed

- Fixed a bug where the auto-complete options like found in `/track-member` fails. The bug was caused by discord's 3-second timeout for auto-completion and ocassionaly slow fetching of usernames from the game. Usernames are now cached to help alleviate this issue. In some cases the auto-complete might fail if you haven't used another command first, but running it a second time or running another command will solve it.

## [1.18.0]

Today I've got another feature update for you all. Special thanks to the beta-testers for the assist on this one!
The update comes with added information in available-bombs to help you determine whether to bomb or spend a token, a complete rework of all error messages, and `/gr-time-used` is now replaced by `/tokens-per-boss`. This command focuses on the important bits: how many tokens you spend each loop and the effect of killing primes or not.

As a little thanks for me I've put out another little code you can redeem that you can find over at https://hominabot.com/

### Added

- **New command!** `/tokens-per-boss` — See how many tokens your guild spent on each individual boss in a season.
  - Optional parameter: `season` — defaults to the current season.
  - Optional parameter: `rarity` — filter by rarity.
- `/available-bombs` now shows **player activity indicators** next to each member, based on their historical token usage at the current time of day (averaged over the last 3 seasons):
  - ✨ Typically active at this hour
  - ⏰ Possibly active at this hour
  - 💤 Typically inactive at this hour
- `/available-bombs` now includes an **active players estimate** — when not everyone is likely awake, the command shows a separate estimate of bombs, expected damage, and boss kill probability based only on players who are historically active at the current UTC hour.

### Removed

- `/gr-time-used` has been removed and superseded by `/tokens-per-boss`.

### Changed

- Error messages shown when a command fails are now clearer and more informative.

## [1.17.1]

### Added

- Added a True/False option to include unknown users in `/season-participation` command
  - These users were previously filtered out.
  - Option name: `include-unknown`
  - Required: No
  - Default: False

## [1.17.0]

The following patch provides two new commands, some quality-of-life changes to help you decide whether to bomb the remaining hp of a boss or spend a token, and some major structural changes behind the scenes. Thank you for using this little hobby project of mine. Here's a code to redeem in-game to show my thanks: HOMINAMAY. Also remember to check out the gleam code for the skulls raffle! It can be found at the footer of all commands.

### Added

- **New command!** `/season-achievements` - See fun guild-wide superlatives and awards for a season. Who dealt the most damage? Who used the most bombs? Find out with this end-of-season summary of guild highlights.
  - Optional parameter: `season` — defaults to the current season.
- **New command!** `/prime-specialists` - See who in your guild deals the most damage to each prime boss, ranked by average damage per token. To give you the most reliable picture, the command pools data from the current season and up to 5 prior seasons that had the same primes active — so even if primes haven't been hit many times this season yet, you'll still get meaningful rankings.
  - Required parameter: `rarity` — the rarity tier to check.
  - Optional parameter: `season` — defaults to the current season.
  - Only players with at least 2 tokens used on a prime are included to avoid fluky one-hit rankings.
- `/gr-availability` and `/available-bombs` now display an estimate of the total damage your guild can do with the currently available bombs
  - Bomb damage is calculated from your guild's level and number of available bombs, displaying minimum damage, average damage, and maximum possible damage.

### Changed

- `/gr-availability` and `/available-bombs` now provide insights into whether or not you can kill a boss with bombs
  - The commands calculate the min, avg, and max damage dealt if everyone with available bombs use them against the current bosses
  - Bomb damage is based on min and max levels for your guild
  - The probability of killing the boss or each prime is displayed in a percentage or text if not possible or the boss is already dead.
  - The damage approximation assumes each bomb's random damage is independent from the others, the damage valuesare uniformly distributed, and all bombs are used
- Major restructuring of the bot's internals to allow quicker development, better test-coverage, and quicker bug fixes.
- Automatic user cleanup changed from 30 to 60 days to avoid confusion when using it after a short break

### Fixed

- Fixed an error that occurs when a command tries to send more than discord's allowed limit of attachments
  - `/season-by-rarity` now sends the graphs in batches if it's more than 10

## [1.16.0]

### Added

- New command: `/tokens-per-loop-by-boss` — shows how many tokens the guild spent on each individual boss per loop in a season.
  - Requires a rarity filter (Common through Legendary+) to keep the chart readable.
  - Each boss gets its own line on the graph, with token counts displayed inside colored circles.
  - Logarithmic y-axis makes it easy to compare bosses even when token counts vary widely (e.g. Mythic vs Legendary).
  - Trend indicators per boss shown in the embed description (e.g. ↗️ +9.4%, ↘️ -12.7%).
- A gleam raffle code for the skulls event has been added to the footer of all the commands.

## [1.15.0]

Have you ever been curious what the changes to the economy introduced in the mythic patch did to your guild raid income? Well, I sure was, and decided to find out by making some changes to the credit history graph. Check it out and find out how your guild was affected by the changes.

### Added

- `/guild-credits-history` now supports an optional **red comparison line** showing the old system's total value (300 credits + orb drops per boss kill, valued by rarity).
  - Enabled via the `old-comparison` option (default: off).
  - Orb values by rarity: Common 0, Uncommon 90, Rare 210, Epic 495, Legendary 1200, Mythic 1350.
  - Shows the average percentage difference between old and new system (only for S82+ seasons).
- Added `starting-season` option to `/guild-credits-history` — allows looking at historical data from a specific season instead of always starting from the current one.
- Trend line now displays percentage change per season instead of just "increasing/decreasing".

## [1.14.4]

### Changed

- `/season-participation` now filters out 'unknown players' (players who have left the guild)

## [1.14.3]

### Changed

- Credits calculation for `/guild-credits-history` now uses 300 credits per boss for season 81 and earlier.
  - Added a note in the embed comparing legacy vs current boss credit rewards.
- Fixed formatting in `/available-bombs` output to use a space instead of a newline.

## [1.14.2]

The API changed how timestamps have handled which led to time-related calculations like bombs and tokens available to go completely haywire.
The problem is now fixed and the bot has received some extra precautions to protect against similar changes in the future.

### Fixed

- Now handles timestamps no matter if they come in seconds or milliseconds

## [1.14.1]

### Changed

- Added a space to the names in the list of `/available-bombs` to ensure you can quickly ping users without having to format anything.

## [1.14.0]

### Added

- **New command!** - `/tokens-per-loop` - See how many tokens your guild spent on each loop in a given season as a line chart.
  - Includes a linear regression trendline (fitted on completed loops only) with a percentage change indicator.
  - Option: `season` — the season to inspect. Defaults to the current season.

## [1.13.1]

I will never hide the fact that I despise Apple and the air their executives breathe.
For some reason, copying the usernames from the available-bombs command was not possible on iOS devices in the same way android and windows could.
I have now changed the formatting to allow apple-users to copy their guildmates names. It looks a bit more messy, but at least everyone can use it now.

### Changed

- Changed formatting of `/available-bombs` name copy-paste formatting so that iOS devices also can copy the usernames.
- Added instructions for how to copy them based on operation system.

## [1.13.0]

Two new commands to help your guild track progress over time. Both charts include a linear regression trendline (fitted on completed seasons only) and vertical markers for notable in-game milestones such as the introduction of Mythic 1 and Mythic 2 bosses.

### Added

- **New command!** - `/guild-credits-history` - See how many credits your guild has earned from guild boss kills over N seasons as a line chart.
  - Each boss kill counts as 1,000 credits. End-of-season leaderboard rewards are not included.
  - Option: `seasons` — number of seasons to include. Min 2, max 20, default 5.
- **New command!** - `/loops-history` - See how many full raid loops your guild has completed per season as a line chart.
  - A loop is counted each time the season's highest-tier boss is defeated. The cap is detected automatically from the data, so it adapts to past seasons (Mythic 1 cap) and future ones without any manual config changes.
  - Option: `seasons` — number of seasons to include. Min 2, max 20, default 5.

## [1.12.0]

A small update to allow for better representation of token-usage in an ongoing season. It now also displays available tokens on top of the used tokens if a user has them available.
Like with all token-calculations, unless a player has provided a player-scoped API key, there is an inherent uncertainty in the calculations. Check out player-tokens and register them if you want 100% precise data.
You can reach out at the support server if you have any questions. As a bonus I've got a code for you all: S100HOMINA

### Added

- `/season-tokens` now shows available tokens stacked on top of used tokens when viewing the current season, giving a clear overview of each member's remaining capacity.

## [1.11.1]

### Added

- The battlesuit definition now allows for Aethana and Shadowsun as flex picks

## [1.11.0]

### Added

- **New command!** - `/gr-damage-history` - See your guild's total damage over multiple seasons along with calculated trend line.
  - Option: seasons - number of seasons to include in the data. Max 10, min 2.

### Removed

- Removed gleam code from footers

## [1.10.0]

One season rarely brings the full picture of a player's performance. This update intends to bring you more extensive insights into player performance by providing you easier access to valuable trends over time.
The update also comes with a little code to help fuel your machines of war: HISTORYREVIEW

### Added

- `/token-history` - **New command!** - See a history of tokens used for a player over N number of seasons
- `/season-by-rarity` now has an optional parameter for how to sort the data.
  - The options are: total damage, avg damage, tokens used, and max damage.
  - Defaults to total damage which was the standard before this update
- `/relative-performance` now has a new optional parameter to choose number of seasons to include in the comparison.
  - Data is pooled for every season and you get a larger dataset to compare each player against, which can even out bad matchups in individual seasons
  - Defaults to 1 season

## [1.9.2]

### Fixed

- The introduction of the `Legendary+` option led to a bug where if the same boss exists at both legendary- and mythic rarity the data got grouped together. This is now fixed.

## [1.9.1]

This is a patch to the meta team definitions.

### Changed

- The neuro team now has additional flex picks: Abaddon, Thaumachus, and Archimatos.
- The custodes team now also contains: Atlacoya

## [1.9.0] - 2026-03-24

### Added

- `/season-by-rarity` now displays datalabels for max-values
  - Datalabels use red text, so if your max and avg is the same they will overlap into a pink/soft red

### Changed

- Hapthatra and Mesophet are no longer bundled into the Menhir boss
  - This was previously done because the API returns them as the same ID
  - However, it is silly to consider them the same as the bosses are different and lend to very different damage scores
  - A workaround is in place to replace their unit IDs based on their encounter index. Hopefully I got which has which index the right way round...

## [1.8.2] - 2026-03-22

### Added

- The `/available-bombs` now also sorts by time since bomb was available after sorting by having a bomb available or not.

## [1.8.1] - 2026-03-20

### Added

- The `/gr-availability` list now sorts players by cooldown after sorting them by number of tokens.

## [1.8.0] - 2026-03-19

### Added

- **New command!** `/player-metadata` - See an overview of the player metadata for your guild: nicknames, who has player api tokens registered and their status.

### Changed

- `/season-by-rarity` now displays graphs for primes and bosses separately. This means a lot more graphs so you now choose whether to show primes or main bosses when using the command. If you want to see all at the same time you must use the command twice (feedback is welcome).
- All commands that lets you choose between numeric mean and median for average calculation now default to median.

### Removed

- `/season-by-rarity` option `show-max` is now deleted. Max values are always part of the command going forward.

## [1.7.0] - 2026-03-11

This update introduces optional per-player metadata for your guild. You can now set custom nicknames that override in-game display names across all commands, and register player-scope API tokens to get precise token/bomb cooldown data instead of estimates.

### Added

- **New command!** `/set-player-nickname` - Set a custom display nickname for any guild member. The nickname overrides the in-game name in all command outputs.
- **New command!** `/clear-player-nickname` - Remove a custom nickname, restoring the member's in-game name.
- **New command!** `/set-player-token` - Register a player-scope API token for a guild member. When set, availability commands (`/gr-availability`, `/available-bombs`, `/tokens-burnt`) will show precise cooldown data from the API instead of estimates.
- **New command!** `/clear-player-token` - Remove a stored player-scope API token, reverting to estimated cooldown calculations.
- New database table `guildPlayerMetadata` for per-player-per-guild nickname and player-scope token storage.

### Changed

- `/gr-availability`, `/available-bombs`, and `/tokens-burnt` now use precise cooldown data from the player API when a player-scope token is registered, falling back to estimated calculations when not available.
- All commands that display member names now respect custom nicknames (nickname > in-game name > Unknown #N).

## [1.6.0] - 2026-03-10

### Changed

- `/relative-performance` has had some tweaks to make the comparisons more fair.
  - 1. One-shots are now included. This was a missed edge-case and is now fixed.
  - 2. A user must now hit a boss twice for the data to be included in the comparison. The intention is to not punish players who have had to use a token against a poor matchup in a cycle or at the end of the season.

### Added

- **New command!** - `/bot-metrics` - Displays some bot metrics regarding the use of commands. Data is counted from the day of implementation and does not represent the entire history of the bot, but is a fun little utility command for those curious.

## [1.5.0] - 2026-02-25

This update brings a new command to help guild leaders identify members who are losing tokens by staying at the 3/3 cap for too long. Instead of just seeing who has used the most or fewest tokens, you can now see an estimate of how many tokens each member has wasted by not spending them before regeneration was paused. Note: this command must be viewed with full knowledge of its technical limitations.

### Added

- **New command!** `/tokens-burnt` - Displays an overview of each guild member's currently available tokens, how many they've used this season, and how many they've burned (lost by staying capped at 3/3 too long).
  - Burned tokens are calculated by comparing each player's `used + available` against the highest value in the guild, which represents the theoretical maximum for someone who never missed a regeneration.
  - Members are sorted by burned tokens (descending), then available tokens, then usage.
  - Includes status icons: 🔴 inactive & capped, ⚠️ capped but has played, 🔵 has some tokens, ✅ all tokens spent.
  - The command also includes detailed explanations of assumptions and caveats (e.g. ±1 token uncertainty, hard cap at the configured maximum tokens per season).

## [1.4.0] - 2026-02-23

There have been some requests for the ability to revoke access to users you have invited using the `/invite-user` command. This update aims to allow that by tracking who you have invited and letting you revoke their access through the new `/revoke-access` command.

Do note that if you have given someone your API key directly you will have to delete this key at Snowprint's website to revoke their access effectively.

There is also the case regarding 'what if a user I have invited invites other users? Can I revoke their access?'. The answer is yes, but only if you've revoked access to the first user first. The bot only keeps track of who invited a user, and only that person can revoke their access. Imagine user A invites B, who then invites C. User A can revoke access to B, but not C. However, if user A revokes access to C, the bot will update user C to count as invited by user A and user A can now revoke their access as well. I hope that made sense...drop by the discord server if you're unsure.

Final note: this does not apply retroactively. Only users invited after this update will be tracked as invited by you. If you reaaalllyyy want someone to lose access you'll have to clean up your distributed tokens.

### Added

- **New command!** `/revoke-access`- Pick a user from a list of users you have invited to use the bot with your API token and revoke their access.
- Tracking of who invited a user to the bot

### Changed

- `/invite-user` now registers who invited the invited user in a new database field.

## [1.3.0] - 2026-02-22

Doing a lot of damage is great, but total damage dealt over a season doesn't mean much if a player is only attacking the easiest boss the entire season. This update introduces a new command that lets you see how well players use each token compared to their fellow guildmates.

`/relative-performance` is a new command that displays a chart of each player's performance relative to their fellow guildmates. For each boss, a player's average damage per token is compared to the guild's average damage per token for that boss. These ratios are then combined using a weighted average (weighted by the number of tokens used per boss). This gives useful insights into two important questions: are you using your tokens efficiently and are you using them against the correct boss?

The update also alleviates some of the feedback given after the 1.0.0 release and brings some other quality-of-life upgrades.

### Added

- **New command!** `/relative-performance` - Displays a horizontal bar chart displaying relative performance within a guild
- A new rarity option for commands: Legendary+ - This rarity filter combines legendary bosses and mythic bosses, as those are usually the most important for intermediate- to advanced guilds.

### Changed

- `/available-bombs` and `/gr-availability` no longer displays users who have left your guild

### Fixed

- Fixed a missing field for the battlesuit team in `/member-stats-per-season`

## [1.2.0] - 2026-02-19

This update changes the chart of `/season-participation` to display more information.

### Changed

- `/season-participation` now displays prime damage and damage to main bosses as two stacked bars with the total damage displayed on top

## [1.1.0] - 2026-02-17

Some wanted to keep the option to fetch member-IDs even though the memberlist is no longer being used, so the `/member-ids` command returns with some modifications.

## Added

- The `/member-ids` command is back already, but this time it fetches the data from the game instead of any memberlist in my database.

## [1.0.0] - 2026-02-14

Homina is leaving early access with the 1.0.0 release. The biggest change: **username handling is now fully automatic**, so you no longer need to maintain a member list or manually manage usernames.

Special thanks to TheTimmyMan (creator of TacticusAnalytics) for collaborating on this, and to all beta testers for verifying that everything works after the change.

### What you need to do

- **Existing users:** no action required (you do **not** need to run `/register` again).
- **New users:** run **`/register`** (or **`/invite-user`** if you’re inviting someone else) and you’re good to go.

### Added

- Automatic username fetching (new middleware)

### Changed

- Commands that previously relied on a manually maintained member list now resolve members automatically.
- If someone is no longer in the guild (or can’t be resolved), they will show up as **`Unknown #1`**, **`Unknown #2`**, etc.
- **`/season-by-rarity`** no longer includes bombs to avoid showing members with negligible damage.

### Removed

- Player tokens are no longer used/required.
- Manual guild member / username management commands:
  - `/add-member`
  - `/add-username`
  - `/member-ids`
  - `/meta-comps`
  - `/guild-token-status`
  - `/memberlist-cleanup`
  - `/player-token-status`
  - `/remove-member`
  - `/update-members`
- `/seasons` (the public API does not reliably return the correct number of seasons)

## [0.39.0] - 2026-02-07

This new patch brings in a new datapoint in the `/season-by-rarity` command. The command currently shows the average damage per token, and to accompany it you now have the option to show the maximum damage dealt to the boss. The intention is to let you compare the average damage dealt against the boss with your best hit. Consistency is key in guild raid so if the two lies are too far apart then there might be time for some strategical changes. Of course, the chart was quite busy already as it is, so the max-damage line is only displayed by using the new optional parameter. The colors in the graph have also been slightly adjusted to fit in the newcomer.

BossG is now also well confirmed as a solid pick in the custodes team alongside Laviscus, if one can still call it the custodes team. For now I'll just stick to that name and wait to see if the community decides on a new name or not.

### Added

- `/season-by-rarity` now has a new option `show-max` where you choose to display each player's best hits against a boss or not.
  - Required: no
  - Defaults: False
  - Red line
- Boss Gulgortz is now an optional character in the custodes team

### Changed

- `/season-by-rarity` graph colors have changed slightly
  - Avg Damage is now a grey dotted line
  - The y-axis for average- and max damage is now grey
  - The y-axis for tokens used is yellow to match the line chart

## [0.38.3] - 2026-02-05

### Added

- Added Laviscus and Aesoth to the custodes team definition. Both will remain optional until the meta has settled and players have Laviscus built further.

## [0.38.2] - 2026-01-31

### Changed

- Updated the guild boss season config 4 to match the new rotation

### Added

- Added a gleam code to the footer of all guild-raid-related commands to use in the LoV Raffle as a creator code

## [0.38.1] - 2026-01-19

### Changed

- Updated the guild boss season config 3 to match the updated rotation

## [0.38.0] - 2026-01-09

I'm back from vacation and we're therefore kicking off the new year with a patch bringing you some solid quality-of-life improvements and introduces the new Battlesuit meta team to all meta-team related commands.

### Added

- **New command!** - `/invite-user` allows users to invite other Discord users to register with their API token. The invited user receives a DM and must confirm or decline via interactive buttons, ensuring explicit consent before registration.
  - Command has a 5 minute cooldown
  - The invited user does not need to do any guild member mapping
  - This is an alternative to giving the user your API token and asking them to register
- **Battlesuit team** is now part of all meta team calculations and charting.
  - Core: Farsight, Revas, Actus
  - Flex picks: Eldryon, Darkstrider, Adamatar, Calgar
- New characters added: Tyrith, Hascule, Laviscus, and Farsight along with their emoji mappings.
- New Machines of War units added to the config: Tsonji and Zkar.

### Changed

- All commands that previously required you to provide which season you want data for now defaults to the current season if no season is provided.
- Users now receive a DM from the bot to alert them if their API token was deleted due to 30 days of inactivity.
- Updated guild raid boss season config 2

## [0.37.2] - 2025-11-02

The new Mythic Avatar has led to some exciting discoveries in meta team variants. Vitruvius is now confirmed as a solid option against the Avatar of Khaine, especially in combination with a mythic galatian. The bot config has therefore been updated to include Vitruvius as one of the optional characters in the custodes team classification.

### Added

- Vitruvius is now an optional character in the Custodes team

## [0.37.1] - 2025-10-23

### Changed

- Updated guild raid boss config 2

## [0.37.0] - 2025-10-15

This update comes after a new review of the current meta teams. After consulting some high-ranked aquaintances and looking into available data, I've made some adjustments to the meta team classification in the bot. The bot also now calculates what the current season is instead of a pesky constant that needs to be updated manually every season, if someone remembers...

### Changed

- Dante is no longer required for a team to be classified as Custodes
- Isabella is now an optional character for the custodes and multihit teams, as part of a niche trick against mythic mortarion. That bitch hurts.
- All commands with a season option now calculates what the current season is based on the date. There are no maximum limit on your input, but it will let you know if it's an invalid value.

### Removed

- Removed the pre-processing of data after the bug in the API was fixed by Snowprint
- Removed a max value for season options

## [0.36.2] - 2025-10-12

### Changed

- Helbrecht is now also included in the optional entries for the custodes meta team

## [0.36.1] - 2025-10-03

A quick hotfix to `/member-stats` showing faulty values.

### Fixed

- Fixed a bug where custodes damage was not being handled properly which led to erroneus values

## [0.36.0] - 2025-10-03

The Custodes team is emerging as one of the strongest guild raid teams and is therefore now included in the meta-related commands. The update also brings some quality-of-life features that aims to make your life easier, thanks to suggestions from HZM and Devastator.

### Added

- **Custodes** team is now part of all meta team calculations. For a team to qualify as the custodes team it must include: Trajann, Kariyan, Dante, Kharn and one of the following: Ragnar, Mephiston or Abaddon. (subject to change)
- **New command!** - `/memberlist-cleanup` removes members from your memberlist that are not currently in your guild in-game.
- `/bot-stats` now include the bot's version

### Changed

- `/available-bombs` now removes players no longer in your guild from the result.
- This won't impact you directly, but some significant refactoring has been done to make further development and testing easier.

## [0.35.0] - 2025-09-25

This update brings you a new command to get more detailed insights into the highest performing team against guild raid bosses, the bot gets lots of tacticus heroes emojis for its own use, and a little gift for you: HOMINA35

### Added

- **New command!** `/best-comps` This command shows you which heroes were part of the team that dealt the highest damage against each boss in a given season.
- Bot emojis for every unit in the game

### Fixed

- Fixed `/available-bombs` requiring you to add a space after usernames to make it ping the user.

## [0.34.2] - 2025-09-24

### Changed

- Changed current season constant 83->84

## [0.34.1] - 2025-09-21

### Fixed

- `/season-highscore` no longer displays all names as 'unknown'.

## [0.34.0] - 2025-09-19

### Added

- **New command!** - `/player-token-status` lets you see what players in your guild has the optional player-scope API key registered that is required for a couple of features. Drop by the support server if you're unsure of what this means.

### Changed

- All commands with a season number parameter now has the current season number set as an upper limit. You can no longer try to fetch data for the wrong season.

### Fixed

- Fixed a bug where someone could read the username of a user who had left the guild and had been deleted from said guild's memberlist, but had been added by their new guild.

## [0.33.2] - 2025-09-16

### Fixed

- Fixed a bug in the pre-processing of API-data which led to incorrect processing of pre-legendary bosses.

## [0.33.1] - 2025-09-10

### Changed

- Updated the current guild boss season config to include the recent changes to the boss order and the new mythic boss.

## [0.33.0] - 2025-09-07

The mythic update brought tons of cool stuff to the game, but also upset the machine spirit of the API slightly that affected data at, and after, the mythic tier. This update brings a workaround to these issues until Snowprint has time to fix the issue on their side. Special thanks to Tani for testing the workaround during development.

### Added

- Data from the API is now pre-processed if the guild has reached the first mythic boss of the season. The preprocessing corrects the tier, set, and rarity of the bosses so that it shows up correctly, with the right looping values, in all commands.

## [0.32.2] - 2025-08-26

### Changed

- Updated guild raiss boss config 3 to match the new config in season 82.
- Add Riptide emoji

## [0.32.1] - 2025-08-26

### Changed

- Added info about guild vs player token in `/help`

### Fixed

- Fixed a small bug in the naming of legendary and mythic bosses
- Fixed missing sorting of highscores

## [0.32.0] - 2025-08-26

Summer vacation is over (boo) but that means time for a new update (yayy). The recent mythic update has brought some pretty big changes to the guild raid situation and the goal of this update is for the bot to be ready for the upcoming mythic guild raid boss.

### Added

- **New command!** - `/available-bombs` is a simpler version of `/gr-availability` that only cares about bombs. It gives you an overview of available bombs and then lets you copy-paste the usernames of those with an available bomb, and optionally, you can get those who have a bomb available within an hour.
  - Optional parameter: `soon` - Display members who have a bomb available within the hour
- All commands with rarity options now include the Mythic option
- Adamantium rank added to the options in `/meta-comps`
- `/track-member` now also includes maximum damage dealt to each boss when a rarity filter is selected.

### Changed

- Changed how 'unknown' usernames are handled. Each userID that has no registered username in the memberlist now get its own number (Unknown 1, Unknown 2, etc.)

### Fixed

- Fixed a small bug where the displayed number of total bombs available in `/gr-availability` and `/available-bombs` is based only on the memberlist. It now includes players who have participated and is capped at 30.

### Special note

- The next guild raid season changes fundamentally how the game loops over guild raid bosses. This update aims to support that, but that also means that how looping is calculated is now incompatible with prior seasons. Using the `/gr-time-used` commands on past seasons will give some funky results for looping numbers, but the data itself will still be correct.
- I've had to make some assumptions regarding how the API will be affected by the upcoming changes to guild raids, which will only be confirmed correct or false when the new season gets going. If you run into any issues please notify me on the support server, but do look in case someone else have already reported it.

## [0.31.2] - 2025-08-13

This is just a small patch to update the current season config now that we're all fightin' the Riptide battlesuit. Note that changes to the guild raid configs means that the `/season-same` will be misleading for a while since the bosses have changed over the seasons.

## [0.31.1] - 2025-08-06

Quick patch to clarify that the bars are stacked in `/season-by-rarity`, not overlays. The blue value is damage dealt to the boss and the purple bar is damage dealt to primes.

### Changed

- Changed embed description of `season-by-rarity` to make it more clear that the bars are stacked.
- Removed datalabels in `season-by-rarity` when they're 0

## [0.31.0] - 2025-08-05

The server is now back up and running, stronger than ever, and with it comes a new update focused on improving the details provided in graphs. I can only thank you for your patience these last couple of days. The Machine spirit should now be satisfied and stable for the foreseeable future.

### Added

- Multiple graphs now have datalabels so that you know exactly what values you are reading off the graph

### Changed

- `season-by-rarity` now displays damage dealt to primes as stacked bars instead of just including them in the data.
- `season-by-rarity`'s embed description is now more detailed so that you know what you're looking at.
- `season-by-rarity` now has a separate y-axis on the left side for average damage per token so that it is easier to read more detailed values and not just see trends.

## [0.30.0] - 2025-07-31

This update provides optimization of database reads to improve overall performance of the bot and some readability improvements. The bot has grown a lot quicker than I ever imagined. As a thank you for all the great feedback, help with testing, moderation, and support, I've managed to get a you little code to use in-game: HOMINA.

### Changed

- Database reads for usernames are now 30x faster. Testing was done on my own computer, so the gain is possibly even higher on the server with slower HDDs vs my faster SSDs
- Improved mobile formatting in `/track-member` to eliminate weird indents.

### Added

- `/member-stats-by-season` now displays which Rarity filter you selected.

## [0.29.1] - 2025-07-28

A small fix to some command descriptions regarding whether or not they include primes in their calculations.

### Fixed

- `/member-stats-per-season` - Description now correctly informs that the stats include primes in the calculations.

### Added

- Added explicit confirmation that commands include primes to:
  - `/inactivity-by-season`
  - `/season-tokens`
  - `/season-participation`

## [0.29.0] - 2025-07-28

This patch is mostly a maintenance patch on the technical side of things. Bit of oil to the cogs, if you will. The patch also brings a minor bugfix and some reliability improvements.

### Fixed

- Off-by-one bug led to `/track-member` not starting from the current season which wasn't intended. If you prefer the old version let me know.
- Fixed some minor reliability issues regarding error handling

## [0.28.0] - 2025-07-23

This update provides some new options to existing commands and tries to improve unclear descriptions.

### Added

- New option for `/gr-time-used`: Show-delta. Enabling this lets you see the difference in time, tokens and bombs used for each looped legendary boss. Each delta uses the first run of the boss as the baseline for comparison.
- New option for `/track-member`: average-method. Previously this command used exclusively numeric mean as the method to calculate the average. Now you can choose to use median instead. Defaults to mean.

### Changed

- Changed the description in `/meta-team-distribution` to make the command easier to understand.
- Changed the graph titles in `/meta-team-distribution` to make the graphs easier to understand.

## [0.27.0] - 2025-07-21

This update aims to simplify the process of adding new members to the memberlist when they join your guild by bringing a new command. Now when a member joins your guild you can use this one command and just provide their username. No need for copy-pasting IDs anymore.

### Added

- **New command!** - `/add-username`. Updates the username of the first member in the memberlist that doesn't have a registered username.

## [0.26.0] - 2025-07-20

This patch aims to provide more clarity to users regarding how to use the bot and adds optional rarity filter to `/season-participation`.

### Added

- `/season-participation` now has an optional rarity filter.
- `/help` now has link buttons to the support channel and github repository

### Changed

- `/meta-team-distribution` now has additional information regarding the charts. Hopefully these make them easier to understand.
- `/help` now has more detailed explanation regarding registering for the bot

## [0.25.0] - 2025-07-17

This update brings more strict definitions of how meta teams are defined in all commands related to meta teams and adds info to relevant commands on whether or not they include side-bosses/primes in their calculations.

### Changed

- Meta team calculations are now more strict
  - Required number of meta heroes for it to count as a meta team **3 -> 5**
  - The admech team now checks for 3 lynchin heroes (Rho, Tan, Actus) instead of just Rho
  - The intention of the earlier implementation was to allow for some more casual variations that newer players often have, but I have later changed my mind as I don't think the compromise between precision and availability is worth it.
- More commands now display if sidebosses are included or not in calculations

## [0.24.1] - 2025-07-04

Tiny bugfix that fixes how the time-used command displays the primes for Szarekh. They were previously combined into one due to having the same unit ID, but they now receive their encounter-index added to their name to distinguish them. Thanks to @Nacktbaden for the bug report.

### Fixed

- `/gr-time-used` now separates the two Menhir sidebosses in the data instead of combining them into one.

## [0.24.0] - 2025-07-03

It is time to make more use of the Player-scope tokens. This update provides a new command that uses the optional Player scope API keys that members or guild leaders can add using the `/add-member` command to show which meta comps members of your guild own.

### Added

- **New command!** `/meta-comps` - Shows what meta teams players, that have provided a Player-scope API token, have at a minimum rank threshold of your choosing. A player having a meta team is defined as them having the lynchpin hero of that meta team (Ragnar, Rho, Neuro) and at least 5 characters that are part of the meta team or a variation of it. This approach is intended to be a compromise between what is the perfect meta team and the various variations or 'discount' versions that are out there.
  - Optional param: Rank [Stone, Iron, Bronze, Silver, Gold, Diamond] - The minimum rank all characters of a meta team must be for the bot to consider the player having that team.

### Changed

- Changed name of command `/get-member-ids` -> `/member-ids` for simplicity.

## [0.23.0] - 2025-07-02

This update brings two new commands; one for seeing the highest damage each member managed to do against a boss in one battle and a utility command to see if players in your guild has registered a Player-scope api token.

### Added

- **New command!** `/season-highscore` - Displays a graph showing the max damage each member did against each boss in one battle and with what meta team. Also includes a CSV file you can use as a table or open in a program like Excel to see the detailed numbers. The command only shows data for the specified Rarity to make the data possible to display in a reasonable manner.
  - Required param: season number
  - Required param: boss rarity
- **New command!** `/guild-token-status` - Displays a list of your guild members and shows who have a player token registered.

## [0.22.0] - 2025-06-23

This update bring a new command so that you can be more aware what time of the day your players are available to play.

### Added

- **New command!** `/activity-per-hour` - See when during the day your guild is most active based on data from the current and previous season.

## [0.21.2] - 2025-06-22

The people has spoken and they are wise. All rarities are now in the range 1-5, (L1, L2, ..., L5 etc)

## [0.21.1] - 2025-06-22

Tiny patch this weekend as I've been a bit busy hosting guests of my partner. Going to be moving next week, but I'll try to get at least one update out with some more functionality.

### Changed

- `/bot-stats` now also shows the count of guilds and guild-member-mappings to display the number of members that are being processed by the bot.
- Changed visibility of `/help` and `/bot-stats`
- The instructions on how to register for the bot in the `/help` command now specifies that you don't need to use `/get-member-ids` and `/update-members` if someone in your guild already have done it.

## [0.21.0] - 2025-06-20

This updates provides two new commands for season configs and improvements to existing commands.

### Added

- **New command!** `/season-bosses` - This command returns a display of the guild raid bosses in the previous 5 guild raid seasons.
  - Optional parameter: `Rarity` - filter by rarity.
- **New command!** `/season-same` - Displays the past seasons that has the same guild raid bosses as the provided season.
  - Required parameter: `season` - The number of the season you want to find a similar raid boss config for.

### Changed

- Improved the readability and compactness of the `/gr-availability` command to use more emojis over text. Hopefully this makes the command more useful for mobile users.
- Tweaked pagination limits for `/gr-time-used` to display more data per page if primes are not displayed.
- Added caps to tokens used in a season and guild members in the average calculations for `/track-member`
- All displays of guild raid bosses with rarity and number (E3, L1 etc) are now zero-index-based -> the first one is L0 and the fifth legendary boss is L4.
- The label text for damage dealt in `/season-by-rarity` is changed from being the same as the graph title -> "Total damage"

## [0.20.0] - 2025-06-19

### Added

- `/gr-time-used` now has an optional parameter `separate-primes` (True/False) which lets you show the time spent on each prime separately to the main boss.

### Fixed

- Fixed data missing in `/track-member` when Rarity was selected
- Number of players used to calculate the average damage dealt in a guild is now capped to 30, no matter how many participated in a guild across a season.

### Changed

- `/gr-time-used` should be more readable and compact:
  - Fields added to display options selected and time spent between first and last token/bomb used
  - Discord emojis used to take up less space
  - Shortened down rarity and loop text

## [0.19.1] - 2025-06-19

### Changed

- Averages in `/track-member` now include one decimal point.

### Fixed

- Now uses userIDs to calculate averages in `/track-member` instead of username. Using username in older seasons with members who have left led to a lot of members being grouped under the name "Unknown", causing our elite 'player' Unknown to having a total number of tokens way above what's possible.

## [0.19.0] - 2025-06-18

This update brings two new commands and some minor usability improvements.

### Added

- New command: `/track-member` - Lets you track the performance of one member in relation to the guild average over multiple seasons.
  - Required parameter: username - The username as it is displayed in-game of the member you want to check.
  - Optional parameter: Rarity - Lets you filter the data by rarity and display more detailed stats for the individual guild bosses at that rarity.
  - Nb! There is no way for the bot to know how many users the guild had in prior seasons, only who participated. For most people this will be everyone, but some variations in the average value can occur in comparison to other commands who include inactive players.
- New command: `/test-token` - A simple test of your registered API token with (co-)leader permissions and Raid+Guild scope. No parameters required.

### Changed

- `/register` now explains that you don't need to register guild-member usernames if someone in your guild has already done it.
- Minor changes to logging of HTTP error codes returned by the Tacticus API for better debugging

## [0.18.0] - 2025-06-17

I'm back from vacation which means development is back on again.

### Added

- `/season-tokens` and `/season-bombs` now also displays average value in the chart legend.
- Trajann is now included in the multi-hit team definition due to the potential variant he is part of.

### Changed

- `/season-by-rarity` now has the mean/median option and displays a dotted line for the average value
- Changed the use of average/median -> mean/median to be more mathematically correct.

## [0.17.0] - 2025-06-06

This update provides support for optional usage of the Player-scope API tokens and increases data privacy by deleting stale data (30 day cutoff) from the database.

### Changed

- `/add-member` now takes in an optional argument of player-api token. This is of course encrypted in the database.
- `/gr-availability` now checks for existing player API tokens and tries to fetch GR token and bomb status from the API if available. If not, then the old calculations are used.
- `/gr-availability` now only shows total bombs and tokens for the guild at the bottom. The duplicate bugged me.

### Added

- Umzug is now used for database migrations
- A job now looks for stale data in the database every 24 hours. If any data has not been used in 30 days, it gets sent to the incinerator.
- More input-validation of IDs in commands

## [0.16.3] - 2025-06-06

### Changed

- Improved `/gr-available` command:
  - Now includes a warning that token cooldowns may have inherent uncertainty due to data limitations, which may affect cooldown accuracy.
  - Enhanced embed formatting for the display of total tokens and bombs.

### Fixed

- `/gr-available` now more accurately estimates token and bomb cooldowns by including data from the previous season in the calculation.

### Other

- All error and success replies in `/update-members` are now ephemeral, ensuring only the user who initiated the command can see them.

## [0.16.2] - 2025-06-05

### Added

- `/gr-available` now displays the total tokens and total bombs available in your guild

### Fixed

- `/gr-available` now includes users who have not participated in guild raids so far in the season

### Known bugs

- `/gr-available` is currently a little off on token-calculation at the start of a season. I think it normalises fairly quickly as the season goes on. I'll be working on a fix to ensure its accuracy at the beginning of seasons.

## [0.16.1] - 2025-06-02

Quick hotfix to remove a copy-paste related typo. Special thanks to @JRC for the bug-report!

### Changed

- Changed incorrect use of `bombs` to `tokens` in `/season-tokens` command that was caused by an unfortunate copy-paste accident :clown:

## [0.16.0] - 2025-06-02

This update provides functionality to see how many bombs guild members have used. Also introduces average values for certain graphs. In these cases you can choose between average (mean) or median comparison. Median is recommended if your guild has a lot of variety in its data. Average is recommended for those with less variety.

### Added

- **New command!** `/season-bombs` - Returns a graph displaying how many bombs each member has used. Also shows the average (either mean or median value) bombs used
  - Required parameter: season (number)
  - Optional parameter: average-method (Median or Average)
  - Bars are colored depending on standard deviation of the average value
- `/season-participation` now has two new optional parameters and also displays the guild's average damage:
  - Optional parameter: show-bombs (True/false) - Choose if you want a line displaying number of bombs used in the graph - default: false
  - Optional parameter: average-method (Median or Average) - default: average

### Changed

- `/tokens-by-seasons` renamed to `/season-tokens` and now displays a graph instead of table with colored bars based on standard deviation from the average.

## [0.15.0] - 2025-05-30

This gives you more options for management of guild members.

### Added

- `/add-member` - Add a user-username mapping for your guild
- `/remove-member` - Remove a user-username mapping in your guild

### Changed

- `/get-member-ids` - Now includes usernames in the JSON file if they exist.
- `/seasons` - Changed format to an embed with some more information about the data and the current season
- All uses of the word 'tier' has been replaced with 'rarity' as it is more intuitive

## [0.14.0] - 2025-05-28

### Added

- `/bot-stats` - An initial bot stats command that shows the current uptime, count of servers running the bot and the number of registered users. (60 second cooldown).

## [0.13.1] - 2025-05-28

Hotfix of the register command not properly encrypting tokens.

### Fixed

- `/register` now properly encrypts the token. A limitation I was unaware of it in the database-library I'm using led to my encryption hook not being called on new registrations.

## [0.13.0] - 2025-05-27

This update provides encryption of Tacticus API tokens, including those already registered, with the intent of increasing privacy of users.

### Added

- CryptoService - A service that performs AES-256-CBC encryption and decryption
- Use of an external secrets manager for encryption key and other bot-related secrets

## Changed

- The Tacticus API token column is now encrypted when written to the database and decrypted on database reads
- Existing API tokens have been encrypted

## [0.12.0] - 2025-05-26

This patch provides a new command that gives more detailed statistics per member in a given season, with the option of exporting it as a .CSV file which can be imported into Excel, Google sheets etc. The patch also improves readability of the availability command.

### Added

- `/member-stats-per-season` command that provides more detailed stats per member for a given season
  - Required param: season (number) - The Guild raid season
  - Optional param: rarity (Rarity) - If you want to filter stats by rarity
  - Optional param: export (boolean) - Do you want a csv of the data?

### Changed

- Improves readability of the `/gr-availability` command.
  - 3/3 tokens now leads to a ⚠️ icon
  - Names are at the end in bold to align all data
  - Times are now always of the same length
  - No cooldown now has text the same length of timestamps
  - Data is sorted based on guild raid tokens

## [0.11.0] - 2025-05-15

### Added

- Command `/gr-time-used` to see how much time and tokens it took to take down a guild-raid boss
  - Mandatory season option
  - Optional rarity option
  - Pagination

- Pagination library that extends Discord.js' EmbedBuilder
- New Data transformation service
- First testsuite

## [0.10.0] - 2025-05-11

Provides functionality to see your guild's available GR tokens and bombs.

### Changed

- `/available-bombs-tokens` has changed name to `/gr-availability`

### Fixed

Fixes the incorrect calculation of available guild raid tokens

### Added

Adds cooldown timers for both bombs and guild raid tokens if there are any

## [0.9.1] - 2025-05-09

Temporarily disables the `/available-tokens-bombs` command due to a bug leading to incorrect data.

There is unfortunately no way to calculate this data correctly with just the guild APIs and a solution would require API tokens for each player.

## [0.9.0] - 2025-05-09

Special thanks to `WolfLord 5's` for the feature request.

### Added

- `/available-tokens-bombs` command that returns a list of users who have bombs or guild raid tokens available

## [0.8.5] - 2025-05-08

`/get-member-ids` result is now only visible to the user who called the command.

## [0.8.4] - 2025-05-08

### Fixed

- Registering a token when you already have one registered no longer causes a database error

## [0.8.3] - 2025-05-08

Hotfixes to logging errors properly

## [0.8.2] - 2025-05-08

Minor bugfix

## [0.8.1] - 2025-05-08

This patch focuses on improving meta distribution by adding missing meta team members and adding a lynchpin check to the meta distribution calculator.

Special thanks to `Paper404` for useful feedback and help fetching hero IDs for characters I haven't unlocked

## [0.8.0] - 2025-05-06

Minor bugfixes and a new command

## Added

- `/tokens-by-season` command that returns a list of tokens used by each member in a given guild season. This is pretty much the same as `/inactivity-by-season` with a very high threshold, but is more intuitive as its own command.

## [0.7.2] - 2025-05-06

Refactors how canvases are used to save memory and adds a background and some padding to charts.

## [0.7.1] - 2025-05-06

Fixes breaking bug in the cases where a player is not registered to the guild or has left the guild and is therefore no longer mapped to a username. Graphs now include a listing for 'Unknown' player in these cases.

Adds improved logging for more effective debugging.

Special thanks to `Mr. Squiggles` for notifying about the errors.

## [0.7.0] - 2025-05-06

Homina is now up and running on a dedicated server and should be available to the public at almost all times (some downtime between updates may occur).

### Changed

- Changed logging to use rolling

### Added

- A help command
- A delete command
- ToS
- Privacy Policy

## [0.5.0] - 2025-04-28

### Changed

Reworked entirely how player-mappings are handled. Instead of a stupid JSON-file, they are now stored in the database. This means that the bot can be used without users running their own instance :tada: Hopefully Snowprint changes the API to include the username in their API, but this works until then.

### Added

- A new `/get-member-ids` command that returns a JSON file with your guildmembers' ids and a placeholder value for you to fill out.
- A new `/update-members`command where you can update your guild's members by providing a JSON file containing userId and username mappings. See the README if you're unsure on how to do this

## [0.4.0] - 2025-04-28

### Added

- A new `/inactivity-by-season` command that provides an overview of inactive players for a specific season based on a token usage threshold.
  - **Parameters**:
    - `season` (required): The season to check (minimum value: 70).
    - `threshold` (optional): The minimum number of tokens required to be considered active (default: 1, minimum value: 1).
- Added this changelog. Future updates will be explained here.
