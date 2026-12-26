---
name: Keyring
category: platform
description: "A web and mobile app to look after houses: what they have, what needs maintenance and how they should look."
order: 9
role: Full-stack developer
stack: [Laravel, Livewire, Tailwind, Laravel AI, React Native, Expo]
accent: "#8fa6ff"
images:
  - ../../assets/projects/keyring/1.webp
  - ../../assets/projects/keyring/2.webp
  - ../../assets/projects/keyring/3.webp
  - ../../assets/projects/keyring/4.webp
  - ../../assets/projects/keyring/5.webp
mobile:
  - ../../assets/projects/keyring/mobile-1.webp
  - ../../assets/projects/keyring/mobile-2.webp
  - ../../assets/projects/keyring/mobile-3.webp
notes:
  - { by: QA, on: 2, text: "The note that says “Test” is mine. The flowers were real." }
  - { by: Junior 2023, on: 3, text: "Air filter, every 3 months. Mine came with the apartment." }
---

## The challenge

Looking after someone else’s house means remembering a lot: which filter is due,
where the good sheets are, how the owner likes the bed. That usually lives in one
person’s head and in a very long chat. And the owner and the person who takes
care of the house may not even speak the same language.

## What I built

The whole thing, on my own: the web app, the API and the mobile app for iOS and
Android, in English and Spanish.

- **A protocol for each arrival.** Before the owner gets there, the house is
  checked point by point. Each one is done or has a problem, with a note.
- **Maintenance that remembers itself.** Every task has a frequency. Marking it as
  done, with a photo if needed, sets the next date.
- **A manual of how things should look.** Photos and steps for each corner of the
  house, with a link to share one page with someone who has no account.
- **Walk and talk.** The owner records a tour of the house in English, or the
  caretaker dictates in Spanish, and the AI turns it into a list. Nothing is saved
  until a person reviews it.
- **Everything the house has.** An inventory with photos, by floor and by room.
- **Private things stay private.** The mobile app locks with Face ID or a
  fingerprint and hides contacts and keys until you ask to see them, and each role
  only sees what it should.
- **A reminder at eight.** Every morning, by email and on the phone, with what is
  due that day.
