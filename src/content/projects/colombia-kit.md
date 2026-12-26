---
name: colombia-kit
category: library
description: "Open source tools for Colombian data in JavaScript and PHP: tax IDs, municipalities and addresses."
order: 12
repo: https://github.com/Mazagonzalez/colombia-kit
stack: [TypeScript, PHP, Laravel]
accent: "#ffd23f"
images:
  - ../../assets/projects/colombia-kit/1.webp
---

## The challenge

Almost every Colombian project ends up rewriting the same things: the check digit
of the NIT, the list of municipalities, or something that understands that "Cra",
"Kra" and "KR" are the same street. I got tired of copying it from one project to
the next.

## What I built

- **Three small packages.** `nit` calculates and validates tax IDs, `divipola`
  has every department and municipality with its official code, and
  `direcciones` reads and cleans addresses.
- **The same in two languages.** JavaScript and PHP share the data and the test
  cases, so both give the same answer.
- **At home in Laravel.** The PHP package adds validation rules: `nit`,
  `municipio` and `direccion`.
- **No dependencies.** Free, under the MIT license, on npm and Packagist.

## Results

Between late November and late December 2026, the municipalities package alone
had more than 1,000 downloads on npm.
