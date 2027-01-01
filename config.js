// Settings you can change.
// Version scheme: vMAJOR.MINOR. MINOR goes up for any visible change (a feature, sound, fix or more answers).
// MAJOR goes up for something big: a new week of questions, a redesign, or a change to how scoring works.
// 1.0 launch  1.1 menu button and cleanup  1.2 sounds that grow with rarity
// 2.6 more answers for days 1-7
// 7.1 shop items bought while the server was behind are saved to it, fixes to the 404 page and rejected answers, and a safer owner login
// 7.0 an eighth week of questions (days 49 to 55), Endless dig with four zones below 700 m, sounds for the buried things
// 6.3 the Finds page, whale bones and a mainframe, older days as shafts, Esc and typo fixes
// 6.2 new mountains, sky and light in the scene, names for the buried things, a best-day flag, softer page changes
// 6.1 the menu sits in the middle of the left half on wide screens
// 6.0 a seventh week of questions (days 42 to 48), offline play, suggest a rejected answer from the results
// 5.9 the penguin on the menu, a depth ruler, and a calmer look everywhere
// 5.8 streak flame that grows, full stats page, penguin pets, keyboard shortcuts, motion setting
// 5.7 sound settings, distro skins in the shop, and more secrets
// 5.6 new secret achievements, and a Secrets part in the achievements list
// 5.5 no more list of other answers you could have given
// 5.4 nine more days (33 to 41) with new topics, repeated questions removed, over 1,000 more answers on earlier days
// 5.3 eight new days (33 to 40), many more answers, meters back to 10 to 100 per answer
// 5.2 a livelier deep zone below 4,500 m
// 5.1 a livelier ice layer
// 5.0 depth counts ten times as many meters, a new way to hold the drill, no speech bubble
// 4.8 more answers for day 1 and day 2 questions
// 4.7 answer lists cleaned up and extended
// 4.6 backend limits against spam and fake scores
// 4.5 28 new cosmetics, slightly higher prices
// 4.4 try on cosmetics before buying
// 4.3 a secret achievement
// 4.2 panic eyes smaller
// 4.1 panic eyes squeezed shut instead of wide
// 4.0 shop and outfits, hard mode, sunrise/sunset/moon phases/rain/blizzard, penguin reactions, themes, real-player rarity, 8 new days
// 3.8 feedback wording
// 3.7 feedback box, 16 more achievements
// 3.6 rare northern lights and their achievement, steady weather per day
// 3.5 day and night, surface snow, helmet light
// 3.4 spelling help on the remaining prompts
// 3.3 about 2,400 more answers on the roomiest older prompts
// 3.2 more answers on the thinnest prompts
// 3.1 spelling help on nearly every prompt
// 3.0 days 15-24, streak badge, result image, penguin reactions, per-prompt result sound
// 2.9 BETA tag no longer blinks
// 2.8 BETA tag with hover note on the main menu
// 2.7 even more answers across days 1-7 (researched from Wikipedia lists)
// 2.5 question-by-question results
// 2.4 achievements
// 2.3 stats on one row
// 2.2 version number always up to date
// 2.1 What's new page
// 2.0 second week of questions, play-any-day menu, stats and streaks, share card, icon, leaderboard and suggestions
window.DEEPROOT={
  version:"7.1",
  launch:"2026-12-16", // Day 1 is this date (year-month-day), counted in UTC. A new day starts at midnight UTC for everyone.
  unlockAll:false,     // true opens every day at once, handy for testing
  supabaseUrl:"https://ujphstqupaajgltovpny.supabase.co",      // online database for the leaderboard and answer suggestions (see setup.sql). Leave empty to turn both off.
  supabaseKey:"sb_publishable_fEc69A4b2uwe4nD1UFHx1w_AePY7tWt"       // the public "anon" key of that project
};
