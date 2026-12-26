---
# Copy this file as <slug>.md (the filename becomes the URL: /projects/<slug>)
name: Project name
category: landing # landing | app | platform (web and mobile) | ecommerce | library
description: "One sentence shown in lists and in the page meta description."
order: 99 # lower first; the first seven with a case study are on the home page
year: 2025 # optional
role: Frontend developer # optional
url: https://example.com # optional, "Visit example.com" button
repo: https://github.com/Mazagonzalez/example # optional, "Source code" button
appStore: https://apps.apple.com/app/id0 # optional, "App Store" button
playStore: https://play.google.com/store/apps/details?id=com.example # optional, "Google Play" button
stack: [Astro, Tailwind]
accent: "#8b9dff" # brand color of the page; the text on it is dark
# Screenshots live in src/assets/projects/<slug>/ (PNG/JPG/WebP, any size;
# Astro optimizes them). The first one is the cover and the Open Graph image.
images:
  - ../../assets/projects/example/1.png
# Optional phone screenshots (390x844 at 2x)
mobile:
  - ../../assets/projects/example/mobile-1.png
# Optional jokes of the team on the board: a name from src/scripts/construction/cast.js,
# the number of the image (from 2) and the text, with its Spanish in src/i18n/es.json
notes:
  - { by: QA, on: 2, text: "It works on my machine." }
---

## The challenge

What problem did the client or users have? What were the constraints?

## What I built

Your role, key decisions, the interesting technical parts.

## Results

Numbers if you have them (speed, conversions, users), or what changed after launch.
