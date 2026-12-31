# P1 Accessibility Contrast Review

## Method

Contrast ratios below were calculated from the CSS token hex values using the WCAG relative-luminance formula. This is a token-level calculation, not an axe scan or a claim that the complete application passes WCAG.

## Text contrast

| Token pair | Contrast | WCAG AA normal text |
| --- | ---: | --- |
| Pending text / background | 5.33:1 | Pass |
| Preparing text / background | 6.71:1 | Pass |
| Ready text / background | 6.77:1 | Pass |
| Out-for-delivery text / background | 5.70:1 | Pass |
| Delivered text / background | 6.44:1 | Pass |
| Returning text / background | 5.85:1 | Pass |
| Cancelled text / background | 6.24:1 | Pass |
| Neutral text / background | 6.81:1 | Pass |
| Ink-500 / paper | 4.78:1 | Pass |
| Action / white | 4.95:1 | Pass |

## Focus indicator

The previous focus token `#16B8B0` measured 2.47:1 against white and 2.29:1 against the paper surface, below the 3:1 non-text contrast target. It has been replaced with `#006B5B`, which measures 6.45:1 against white and 6.01:1 against paper.

The application already applies a 2px `:focus-visible` outline with a 2px offset. Radix Dialog, Select, DropdownMenu, and Tabs primitives provide their respective keyboard interaction and focus-management behavior at the component level.

## Not verified

- axe scan of the rendered `/__kit` route (development-only).
- Actual keyboard traversal, RTL arrow-key behavior, dialog focus trapping/return, and screen-reader announcements in a browser.
- Responsive screenshots at 390px, 820px, and 1440px.
- Contrast of every runtime state where components are composed with arbitrary backgrounds.

These items require a browser session and must remain unverified until performed. No accessibility test suite or new dependency was added.
