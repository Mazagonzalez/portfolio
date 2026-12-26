---
name: Lindero
category: platform
description: "Software to sell country lots and collect their installments, with a web app for the office and a mobile app that works without signal."
order: 1
role: Product designer and frontend developer
url: https://demo.cear-lindero.com/login
appStore: https://apps.apple.com/co/app/lindero-pagos-y-parcelas/id6831486021
playStore: https://play.google.com/store/apps/details?id=co.lindero.app
stack: [Laravel, Inertia, React, TypeScript, Tailwind, PostgreSQL, React Native, Expo]
accent: "#9fe57a"
images:
  - ../../assets/projects/lindero/1.webp
  - ../../assets/projects/lindero/2.webp
  - ../../assets/projects/lindero/3.webp
  - ../../assets/projects/lindero/4.webp
  - ../../assets/projects/lindero/5.webp
mobile:
  - ../../assets/projects/lindero/mobile-1.webp
  - ../../assets/projects/lindero/mobile-2.webp
  - ../../assets/projects/lindero/mobile-3.webp
notes:
  - { by: QA, on: 2, text: "I clicked every lot. None of them was mine." }
  - { by: Backend, on: 4, text: "I won’t say who is late. The screen will." }
---

## The challenge

Companies that sell country lots finance them for years, in dozens of monthly
installments. The plan of the land, the sales, the receipts and the list of who
owes what usually live in different places, and the people who collect work in
the countryside, where the signal comes and goes.

## What I built

I structured the whole product and designed it, and I built everything you can
touch: the web app, the mobile app and the public site. A friend of mine built
the backend.

- **The plan is the interface.** Every lot is drawn on the plan with the color of
  its status. Tapping one shows its price, its buyer, what has been paid and
  what is left.
- **Collections that say who to call.** What is due this week, who is late and by
  how much, with a WhatsApp reminder and a button to record the payment.
- **An app that works without signal.** It keeps an encrypted copy of the
  projects on the phone, so lots, clients and balances can be checked offline,
  and it updates itself when the connection is back.
- **Payments in the field.** Cash or transfer, with a photo of the receipt.
- **A door for buyers too.** Each client sees their own lots, installments and
  balance, and the lots that are still available.
- **Many companies, one system.** Each one has its own subdomain, its team and
  its roles: administrator, salesperson and collector.

## Results

The app is published on the App Store and Google Play, and the web app has an
open demo: pick a role and walk in, the data resets every night.
