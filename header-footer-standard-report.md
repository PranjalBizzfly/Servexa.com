# Header & footer standard report: Servexa

Standard v1.0.7 · run 2026-12-14

## Summary

```
Header:        3 moved · 2 fixed · 3 missing · 1 extra
Footer s1:     4 fixed · 1 moved · 2 missing · 1 not measured
Footer s2:     15 moved · 3 fixed · 2 missing
Bottom bar:    6 fixed · 3 moved · 3 removed
Spelling:      0 words
Not working:   not checked in a browser (see note)
```

## Table

| # | Area | Item | Result | Detail | What the developer should do |
|---|---|---|---|---|---|
| 1 | Header | About tab | Moved | The "Company" dropdown (holds About Servexa) counts as About. It was after Teams & roles and is now right after Home | — |
| 2 | Header | Contact | Moved | Was after the theme toggle. Now a normal tab right after Pricing | — |
| 3 | Header | Sign In | Moved | Now after Search and the toggle, styled as plain text (it was an outlined pill) | — |
| 4 | Header | Search | Fixed | Widened to 200px, with "/" at the right end | — |
| 5 | Header | Sign In style | Fixed | Outlined pill → plain text | — |
| 6 | Header | Book a Demo | Missing | — | Add an outlined accent pill between Contact and Search |
| 7 | Header | Get Started | Missing | — | Add a filled accent pill after Sign In |
| 8 | Header | Contact at 1440px | Missing | Hidden below 1536px (unchanged) so the header doesn't wrap | Make room so Contact shows at 1440 |
| 9 | Header | Talk To Sales | Extra | Filled pill at the end of the header. Kept | Consider replacing it with Get Started |
| 10 | Footer s1 | Group headings, incl. Why Servexa | Fixed | 13px extra-bold, 32px accent → 11px bold, 24px accent | — |
| 11 | Footer s1 | Link size | Fixed | 14px, pitch ~29px → 13px, pitch 21px | — |
| 12 | Footer s1 | "All N Pages" pills | Fixed | 13px bold → 11px semibold, all 28px tall, 12px above | — |
| 13 | Footer s1 | Group to group gap | Fixed | 48px → 32px | — |
| 14 | Footer s1 | Pricing group | Moved | Section 2 → middle grid, its own group at the end (s1 has no Company group). Fair Price Guarantee from the bottom bar joined it | — |
| 15 | Footer s1 | Column balance | Not measured | No browser this run. Estimates from the CSS: left ~830px, grid ~680px (row 3 holds only Pricing), right ~640px. The two product-guide groups stay under the side columns' fixed items, because moving either one into the grid made the columns less level | Measure at 1440px. Columns must end within ~80px of each other, with ~40px to the divider |
| 16 | Footer s1 | Company group | Missing | Company pages sit in the "Platform" column | Add a Company group and move Pricing into it. Existing pages: /about, /about-servexa/awards, /pricing, /pricing/free-plan, /pricing/fair-price-guarantee |
| 17 | Footer s1 | Use Cases group | Missing | No page on the site | Add a Use Cases group |
| 18 | Footer s1 | Landing Page link | Missing | Landing page is "/" | Link it in section 1 |
| 19 | Footer s1 | Recognition badge position | Missing | Above Follow Us, not under it. Not moved, per §2.2 | Place it under Follow Us |
| 20 | Footer s2 | All groups | Moved | Auto-balanced stacks → standard order in 5 columns (each column holds 22–25 links) | — |
| 21 | Footer s2 | Group/link style | Fixed | 11px headings, 24px accent, 13px links at 21px pitch, 32px group gap | — |
| 22 | Footer s2 | Live Deals order | Fixed | 4 deals reordered to the standard order | — |
| 23 | Footer s2 | Bottom space | Fixed | ~64px → 48px. Top gap 56px → 40px | — |
| 24 | Footer s2 | About Us → About | Missing | Page exists at /about, not linked | Add it first in About |
| 25 | Footer s2 | Contact group | Missing | Its links (Sales, Media, Partners, Locations) are in "Support and contact". No main Contact link | Split into Support and Contact. Contact page exists at /company/contact-sales |
| 26 | Bottom bar | Layout | Fixed | Row 1: WE ACCEPT and the cards alone, centred. Row 2 (3-column grid): copyright left, Made with mengo.si centred, the four links right. On narrow screens each row stacks centred: links, then copyright, then mengo.si | — |
| 26a | Bottom bar | Row spacing | Fixed | Row 1: 16px → 14px above and below. Row 2: 20px → 14px | — |
| 27 | Bottom bar | Privacy Policy | Fixed | Added, linking /legal/privacy-policy | — |
| 28 | Bottom bar | Terms and Conditions | Fixed | Added, linking /legal/terms-and-conditions | — |
| 29 | Bottom bar | API Integration | Fixed | Added, linking /technology-ecosystem/api | — |
| 30 | Bottom bar | Made with mengo.si | Fixed | "Made With" → "Made with" | — |
| 31 | Bottom bar | Sitemap | Moved | Moved to the right-hand link group, linking /sitemap.xml | — |
| 32 | Bottom bar | Fair Price Guarantee | Moved | → Footer s1 → Pricing group | — |
| 33 | Bottom bar | Privacy, Terms, Cookies (old links) | Moved | Dropped from the old bar. All three are in section 2 → Legal | — |
| 34 | Bottom bar | Explore All Pages | Removed | Not part of the bottom bar | — |
| 35 | Bottom bar | Servexa Overview | Removed | Not part of the bottom bar | — |
| 36 | Bottom bar | Sign In | Removed | Not part of the bottom bar. Still in the header and section 1 | — |

Already OK: header tab spacing (24px between labels, 12px in the right-hand group); brand name has no domain; Home first, Pricing last among the tabs; theme toggle; "WE ACCEPT" label and all 6 cards in the standard order; year generated from the date; no stray numbers; section 2 columns already level.

**Note:** this run checked the code only. Project isolation blocks the system browser, so links, buttons, column heights, and the 1440/900/390px light and dark views were not checked. Measure row 15 and confirm the header doesn't wrap at 1440px before you sign off.
