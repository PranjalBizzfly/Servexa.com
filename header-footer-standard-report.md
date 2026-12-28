# Header & footer standard report: Frubia

Standard v1.0.9 · run 2026-12-18 · checked in headless Chrome on a production build, at 1440, 1280, 900 and 390px, light and dark

## Summary

```
Header:        4 fixed · 1 removed
Footer s1:     11 fixed · 1 moved · 2 removed · 4 missing · 1 extra
Footer s2:     2 fixed
Bottom bar:    3 fixed · 1 kept as is
Spelling:      0 misspelt words (UK and US spellings are mixed, see row 31)
Not working:   0
Links:         211 internal header and footer links, all return 200; 4 external (mengo.si, sign-in, sign-up, book-a-call)
```

## Table

| # | Area | Item | Result | Detail | What the developer should do |
|---|---|---|---|---|---|
| 1 | Header | Book a Demo | Fixed | Outlined accent pill between Contact and Search, linking the existing booking page (SITE.app.bookCall). Shown from 1024px; also in the mobile menu | — |
| 2 | Header | Get Started | Fixed | Filled accent pill after Sign In, linking the existing sign-up page (SITE.app.signup); also in the mobile menu | — |
| 3 | Header | Contact at 1440px | Fixed | Now always shown in the desktop tabs (was hidden below 1536px) | — |
| 4 | Header | Talk To Sales | Removed | Replaced by Get Started; both did not fit at 1440px. Contact Sales stays reachable from the Contact tab and the mobile menu | — |
| 5 | Header | Width | Fixed | Was 134px past the screen at 1280px, and past its 1520px container at every width. The full tab bar now shows from 1440px with tighter spacing (7px tab padding, 8px gaps, 140px search); below 1440px the tabs move into the menu. Measured: no overflow at 1920, 1440, 1280, 900 and 390px; at 1440px the last button ends at 1420px | — |
| 6 | Footer s1 | Talk To Sales button | Removed | Was under Why Frubia (§2.2) | — |
| 7 | Footer s1 | Sign In button | Removed | Already removed earlier at the owner's request (§2.2) | — |
| 8 | Footer s1 | Column flow | Fixed | Fixed blocks with groups underneath → one continuous flow (§2.3), split in the browser from measured heights. A heading keeps at least 3 links, a button at least 2. **1440px:** left 300 + 3 × 227 + right 220px, column ends 821/858/821/846/844 (spread 37px), 40px to the divider. **1280px:** 300 + 3 × 173 + 220px, spread 37px, 40px to the divider. **900px:** 2 equal columns, spread 18px, 40px to the divider. **390px:** 1 column, 40px to the divider | — |
| 9 | Footer s1 | Group to group gap | Fixed | 32px → 36px | — |
| 10 | Footer s1 | Product-guide groups at the sides | Moved | The module groups that sat under the left and right fixed items now join the flow, so they continue across columns like the rest | — |
| 11 | Footer s1 | Headings and links | Fixed | Already 11px headings and 13px links at a 21px pitch; checked in the browser | — |
| 12 | Footer s1 | Group buttons | Fixed | "All N Pages" → "All {Section name}" (e.g. "All Features"). Max 200px, longer text ends in "…", title and aria-label carry the full text. Only "All Claude Plugin Integration Guide" is shortened | — |
| 13 | Footer s1 | Social icons | Fixed | Order Facebook, Instagram, LinkedIn, X, then Email. 44px tiles, 10px corners, brand colours, no shadow or ring. X has a 1px rgba(255,255,255,.18) border. Instagram uses the standard gradient | — |
| 14 | Footer s1 | Social hover | Fixed | Lifts 2px and brightens; motion is off for reduced-motion users | — |
| 15 | Footer s1 | FOLLOW US heading | Fixed | 11px bold, 14px above the icons | — |
| 16 | Footer s1 | Landing, Pricing and Fair Price links | Fixed | In the new Company group: Frubia Overview (/frubia), Pricing, Free Plan, Fair Price Guarantee (§2.2) | — |
| 17 | Footer s1 | YouTube | Missing | Removed earlier at the owner's request; no channel URL is known | Add it fifth, after X, once a channel URL exists |
| 18 | Footer s1 | Email tile | Extra | Added earlier at the owner's request, placed after the five networks | — |
| 19 | Footer s1 | Social URLs | Missing | No profile URL or email address is known, so the tiles are icons, not links | Put the real URLs (and a mailto: address) in SOCIALS in src/components/Footer.tsx; the tiles become links automatically |
| 20 | Footer s1 | Company group | Fixed | New group: About Frubia, Contact Sales, Awards And Recognition, Frubia Overview, Pricing, Free Plan, Fair Price Guarantee. About and Contact moved out of Platform; the separate Pricing group is gone | — |
| 21 | Footer s1 | Use Cases group | Missing | No such page on the site | Add a Use Cases group once the pages exist |
| 22 | Footer s1 | Recognition badge position | Fixed | Moved under the Follow Us icons | — |
| 23 | Footer s1 | Brand logo | Missing | Removed earlier at the owner's request | Put it back at the top of the left column if the standard is to be met |
| 24 | Footer s1 | Long links at 1280px | Fixed | Middle columns are 173px at 1280px, so 6 long links end in "…"; a title on every link shows the full text | — |
| 25 | Footer s2 | Groups and order | — | Unchanged in this run (standard order, 5 columns, set in the v1.0.7 run) | — |
| 26 | Footer s2 | About | Fixed | "About" (the About Frubia page) added first in the About group | — |
| 27 | Footer s2 | Support / Contact groups | Fixed | "Support and contact" split into Support (Support, Help Centre, Support FAQ, Contact Support) and Contact (Contact, Sales, Media and Partnership Enquiries, Office Contacts), in the same column | — |
| 28 | Bottom bar | Divider above row 1 | Fixed | Removed (§4) | — |
| 29 | Bottom bar | Link separators | Fixed | "Privacy Policy · Terms & Conditions · API Integration · Sitemap", separated by · | — |
| 30 | Bottom bar | Floating button | Fixed | Row 2 has 96px side padding from 1024px, so the scroll-to-top button no longer covers the links (checked at 1440, 900 and 390px; links end at 1344px, button starts at 1372px) | — |
| 30a | Bottom bar | "Terms & Conditions" | Kept as is | The standard writes "Terms and Conditions". Same meaning; the owner asked for this wording | Change the label if the exact words are required |
| 31 | Spelling | UK/US mix | — | No misspelt words. UK and US spellings are mixed: Centre, Licences, Programme, Enquiries vs Center, Centralized. Content was not changed | Pick one spelling style and update the page names |

Already OK: section 1 headings 11px and links 13px at a 21px pitch; WE ACCEPT and all 6 cards centred; copyright left, "Made with mengo.si" centre, links right; ~14px padding in both bar rows; light and dark themes match (the footer is always dark); no sideways scroll caused by the footer at any width.

**Second run:** measured twice; the split and every number above came out the same, so a second run changes nothing.

**Files changed:** src/components/Header.tsx, src/components/Footer.tsx, src/components/FooterFlow.tsx (new), src/app/globals.css (social hover, Book a Demo pill, header spacing from 1440px). Nothing was committed, pushed or deployed.
