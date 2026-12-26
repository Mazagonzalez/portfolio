---
name: Spoti-Me
category: app
description: "Personal Spotify stats: your top artists, listening streaks, achievements and a daily guessing game, built from your real history."
order: 6
url: https://spoti-me.vercel.app/
stack: [Astro, React, TypeScript, Tailwind, Prisma, MySQL]
accent: "#d9a6f7"
images:
  - ../../assets/projects/spotime/1.webp
  - ../../assets/projects/spotime/2.webp
  - ../../assets/projects/spotime/3.webp
  - ../../assets/projects/spotime/4.webp
  - ../../assets/projects/spotime/5.webp
  - ../../assets/projects/spotime/6.webp
mobile:
  - ../../assets/projects/spotime/mobile-1.webp
  - ../../assets/projects/spotime/mobile-2.webp
  - ../../assets/projects/spotime/mobile-3.webp
notes:
  - { by: Junior 2023, on: 4, text: "I’m one badge away from Master. Here I’m still a junior." }
  - { by: 3 a.m., on: 6, text: "Don’t look at what plays at my hour." }
---

## The challenge

Spotify only tells you what you listened to once a year, in Wrapped. I wanted
that feeling every day: real numbers from my own history, and something fun
enough that my friends would connect their accounts too.

## What I built

A full-stack app that signs in with Spotify, syncs your listening history in
the background and turns it into stats, recommendations and a few games.

- **Your history, kept.** Spotify's API only returns your last 50 plays, so a
  cron job syncs every account and stores the full history in MySQL through
  Prisma. Everything else is calculated from that.
- **Stats that read like a story.** Plays, unique songs and artists, your
  strongest day, your most loyal song, and how many nights of sleep your
  listening time adds up to, for the last 7 days, the month, the year or all
  time.
- **Something new every day.** A song picked for you, the artist you are about
  to get obsessed with, and "Mystery Track", a guessing game built from your own
  top songs with six tries per day.
- **Reasons to come back.** Listening streaks, 32 achievements that move you up
  through eight ranks, an opt-in monthly ranking with live reactions and a
  weekly email digest.
- **Your color.** Everyone picks their own accent color, and it follows them
  through the whole app and into their emails.
- **Security from the start.** OAuth2 with PKCE, Spotify tokens encrypted with
  AES-256-GCM, sessions stored only as hashes, and an option to export or
  delete all your data.
