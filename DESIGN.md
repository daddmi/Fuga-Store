# FUGA STORE Design Guide

## Design direction

FUGA STORE is a friendly, campus-first marketplace. The interface uses a light sage-and-paper palette, deep green for important actions, and restrained borders instead of stark white panels, heavy shadows, or decorative image-heavy sections.

The layout should feel clear and dependable on small phones first, then expand naturally for tablets and desktop. Keep content readable, actions easy to tap, and pages fast to load on mobile connections.

## Color palette

| Purpose | Color | Value |
| --- | --- | --- |
| Primary action | Campus green | `#24664F` |
| Primary hover / active | Deep green | `#194C3A` |
| Headings | Forest ink | `#183229` |
| Body text | Green charcoal | `#2C4037` |
| Secondary text | Muted green-grey | `#68786F` |
| Page background | Light warm grey-green | `#F7F8F3` |
| Card / content surface | Warm paper | `#FFFEFA` |
| Selected state | Pale mint | `#EDF4EE` |
| Borders | Soft neutral green-grey | `#E4E8E0` |
| Homepage hero | Pale sage | `#EAF2EB` |
| Success | `#216347` on `#E6F1E9` | |
| Warning | `#805D16` on `#F8F0D8` | |
| Error | `#A63E35` on `#F8EAE7` | |

Use the deep green sparingly for primary actions, prices, active navigation, and links. Keep large page areas light. Do not use pure white as the default background.

## Typography

- Use the system sans-serif stack: Inter when available, then platform UI fonts.
- Body text: `16px` with approximately `1.55` line height.
- Use clear, compact headings with responsive `clamp()` sizing.
- Keep supporting text muted but readable; do not rely on color alone to convey status.

## Layout and spacing

- Main content container: maximum width `1200px`.
- Side gutters: `16px` on narrow screens and `24px` from `768px` upward.
- Base spacing scale: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64px`.
- Standard control height: at least `48px`.
- Corner radii: `8px` small, `14px` standard, `20px` large; use pill shapes only for status badges.
- Prefer a fine border and a very soft shadow only when it helps separate content.

## Responsive behavior

| Viewport | Layout guidance |
| --- | --- |
| Up to `380px` | Single-column listing cards; compact header and gutters; stack search controls. |
| `381–767px` | Slide-in mobile drawer with expandable sections; flexible listing grid; forms and primary actions fit the screen width. |
| `768px+` | Two-column listings, split hero and detail layouts, and workspace sidebar. |
| `1024px+` | Three-column listings and expanded footer. |
| `1440px+` | Four-column listings when space allows. |

Avoid fixed content widths. Long listing names, addresses, and user-provided text must wrap rather than cause horizontal scrolling. Keep the workspace navigation visible on mobile.

## Component guidance

- **Header:** Light paper surface, compact brand, clear active link, click- and keyboard-accessible category menus on desktop, and a scrollable touch-first drawer on phones. Show authenticated account actions only after the session and database role are resolved.
- **Homepage hero:** Pale sage field, dark green heading, concise supporting text, a prominent green action, and a paper search panel with direct category links.
- **Listing cards:** Light surface, subtle border, consistent image crop, readable title and naira price, available seller name, and a clear hover/focus state. Product cards show current stock status; property cards show location and inspection fee.
- **Marketplace discovery:** Keep search prominent, show available database categories as horizontally scrollable chips on small screens, and place secondary sorting and filters together.
- **Forms and filters:** High-contrast labels, full-width controls on narrow screens, visible keyboard focus, and clear error/success feedback. Load category choices from the database; preserve an existing selection when editing.
- **Product images:** Let vendors preview, reorder, replace, and remove images. Keep the 5–8 image rule visible, compress before upload, and report upload or cleanup failures without implying success.
- **Dashboard:** Reuse the same palette and card treatment; make current navigation easy to identify.
- **Status colors:** Pair color with text or an icon so status remains understandable without color perception.

## Loading and performance

- Avoid decorative hero images, large background effects, and blur filters.
- Use the existing featured-products section for product discovery instead of making a second homepage request for a hero product image.
- Keep listing thumbnails lazy-loaded; do not add large images or external font dependencies without a clear need.
- Prefer CSS and existing assets over new libraries or large media.
- Respect `prefers-reduced-motion`; transitions and reveal effects must remain optional.
- Never fabricate seller verification, product condition, collection location, prices, or inventory details. Show a verification indicator only when a verified status is present in the data.

## Accessibility

- Preserve semantic headings, landmarks, labels, and skip navigation.
- Maintain visible `:focus-visible` indicators for links, buttons, and form controls.
- Keep touch targets at least `44px` high; primary controls are generally `48px`.
- Ensure text/background contrast remains readable, especially for muted text and button labels.
- Keep all content usable with keyboard navigation and at narrow zoomed viewports.

## Source of truth

The implemented tokens and responsive rules live in `src/styles.css`. The browser and installable-app theme colors are set in `index.html` and `public/manifest.webmanifest`.
