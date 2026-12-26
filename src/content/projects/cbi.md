---
name: CBI
category: landing
description: "Church website for a Barranquilla community sharing worship and discipleship content."
order: 5
url: https://cbi-theta.vercel.app/
stack: [Astro, React, Tailwind]
accent: "#a78bfa"
images:
  - ../../assets/projects/cbi/1.webp
  - ../../assets/projects/cbi/2.webp
  - ../../assets/projects/cbi/3.webp
  - ../../assets/projects/cbi/4.webp
  - ../../assets/projects/cbi/5.webp
  - ../../assets/projects/cbi/6.webp
mobile:
  - ../../assets/projects/cbi/mobile-1.webp
  - ../../assets/projects/cbi/mobile-2.webp
  - ../../assets/projects/cbi/mobile-3.webp
notes:
  - { by: Sunday, on: 2, text: "At last, a project where I’m the busy one." }
  - { by: Design, on: 3, text: "One sentence and nothing else. The hard part was not touching it." }
---

## The challenge

Centro Bíblico Internacional has two campuses, several Sunday services, a youth
night and a lot happening in between: devotionals, sermon series, events, worship, small
groups and missions. Newcomers needed to find a service near them in seconds,
and members needed one place to keep up with everything else.

## What I built

- **A home page that answers "when and where".** Right after the welcome, each
  campus shows its service times with a direct link to directions, followed by
  the church's purpose, its pastors and its values.
- **A page for every ministry.** Worship, CBI College, events, series, missions
  and the daily Bible-in-a-year devotional each have their own page, built from
  the same set of sections so they feel like one site.
- **Campus pages that get people there.** Address, map and a WhatsApp button
  for every campus, plus a floating WhatsApp shortcut on every page.
- **Giving made simple.** A donations page with every way to give, reachable
  from the footer of any page.
- **Static and fast.** Astro renders the content as HTML and only the sliders
  and the menu load JavaScript, as small React islands.
