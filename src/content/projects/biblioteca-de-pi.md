---
name: La Biblioteca de π
category: app
description: "An infinite library written with the digits of π, inspired by Borges, that you can read, see, walk and listen to while it grows."
order: 8
url: https://la-biblioteca-de-pi.vercel.app/
repo: https://github.com/Mazagonzalez/la-biblioteca-de-pi
stack: [Astro, TypeScript, Tailwind, Web Workers, Canvas]
accent: "#e6b95c"
images:
  - ../../assets/projects/biblioteca-de-pi/1.webp
  - ../../assets/projects/biblioteca-de-pi/2.webp
  - ../../assets/projects/biblioteca-de-pi/3.webp
  - ../../assets/projects/biblioteca-de-pi/4.webp
  - ../../assets/projects/biblioteca-de-pi/5.webp
  - ../../assets/projects/biblioteca-de-pi/6.webp
mobile:
  - ../../assets/projects/biblioteca-de-pi/mobile-1.webp
  - ../../assets/projects/biblioteca-de-pi/mobile-2.webp
  - ../../assets/projects/biblioteca-de-pi/mobile-3.webp
notes:
  - { by: Design, on: 2, text: "This is how I get to a simple layout." }
  - { by: QA, on: 4, text: "Checking them one by one. Don’t wait up." }
---

## The challenge

Borges imagined a library with every possible book. If π is a normal number,
which nobody has proved, its decimals hold every possible sequence too: your
birthday, your name, this sentence. I wanted a place where you could watch that
library being written.

## What I built

A page that calculates π without stopping, in your browser, and shows it in six
ways.

- **π, calculated live.** A Gibbons spigot with BigInt in a Web Worker, tuned to
  give the same digits as the reference algorithm about 20 times faster.
- **Six ways to look at it.** Digits, letters in base 26, one color per digit, a
  random walk, sound, and drawings where every digit pulls a thread.
- **Look for yourself in it.** Type a date or a name and it searches the digits.
- **It remembers you.** Your progress is saved in the browser, along with the
  decimal π was on when you arrived.
- **Is it really random?** The distribution of the digits and a chi-squared test
  are updated while the number grows.
