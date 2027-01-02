# Design

This file is the visual source of truth for `community-cares-web`. Read it before
you change a page, a component or a style.

## Source

- The design file is `design/community-cares.pen` in the `transaction-manager`
  repository. Open it in Pencil (pen.dev).
- Page `01 Foundations` holds the tokens. Page `02 Components` holds the
  components. Page `03 Public app` holds the screens of this application at
  360 px and 1440 px, in pt-BR and in English.
- If the code and the design file disagree, the design file wins. Two
  exceptions apply: accessibility rules and verified facts (see
  [Content](#content)).

## Tokens

`tailwind.config.ts` holds the token values. Use the Tailwind class. Do not
write a hex value in a component.

### Color

| Design token | Tailwind class | Value |
|---|---|---|
| `color.brand.50` … `color.brand.900` | `brand-50` … `brand-900` | `#FFF7F0` … `#7C2D12` |
| `color.neutral.0` … `color.neutral.900` | `neutral-0` … `neutral-900` | `#FFFFFF` … `#1A1512` |
| `color.surface.canvas` | `bg-surface-canvas` | `#FAF7F4` |
| `color.surface.raised` | `bg-surface-raised` | `#FFFFFF` |
| `color.surface.sunken` | `bg-surface-sunken` | `#F2EDE8` |
| `color.surface.brand-tint` | `bg-surface-brand-tint` | `#FFF7F0` |
| `color.surface.inverse` | `bg-surface-inverse` | `#1A1512` |
| `color.border.default` | `border-line` | `#E4DCD4` |
| `color.border.strong` | `border-line-strong` | `#8C7F73` |
| `color.border.focus` | `outline-line-focus` | `#C2410C` |
| `color.text.primary` | `text-fg` | `#1A1512` |
| `color.text.secondary` | `text-fg-secondary` | `#756A5E` |
| `color.text.disabled` | `text-fg-disabled` | `#AD9F92` |
| `color.text.on-action` | `text-fg-on-action` | `#FFFFFF` |
| `color.text.on-inverse` | `text-fg-on-inverse` | `#F2EDE8` |
| `color.action.default` | `bg-action`, `text-action` | `#C2410C` |
| `color.action.hover` | `bg-action-hover` | `#9A3412` |
| `color.action.pressed` | `bg-action-pressed` | `#7C2D12` |
| `color.action.subtle` | `bg-action-subtle` | `#FEEBD9` |
| `color.status.<name>.default` | `status-<name>` | see `tailwind.config.ts` |
| `color.status.<name>.subtle` | `status-<name>-subtle` | see `tailwind.config.ts` |
| `color.status.<name>.on-subtle` | `status-<name>-on-subtle` | see `tailwind.config.ts` |

The legacy colors `orange`, `darkOrange` and `gray` stay in the config for the
pages that still use the old layout. Do not use them in new code.

### Contrast

Every text pair below passes WCAG 2.2 AA. Check a new pair before you use it.

| Text | Background | Ratio |
|---|---|---|
| `fg-secondary` | `surface-canvas` | 4.94 |
| `fg-secondary` | `surface-sunken` | 4.54 |
| `action` | `surface-brand-tint` | 4.89 |
| `fg-on-action` | `action` | 5.18 |
| `neutral-400` | `surface-inverse` | 7.03 |

`brand-500` is for the logo mark only. White text on `brand-500` fails AA.

### Typography

| Token | Class | Size / line height | Font |
|---|---|---|---|
| `font.size.display` | `text-display` | 26 / 30 px | Shrikhand (`font-brand`) |
| `font.size.display-md` | `text-display-md` | 32 / 37 px | Shrikhand |
| `font.size.display-lg` | `text-display-lg` | 40 / 46 px | Shrikhand |
| `font.size.h1` | `text-h1` | 30 / 36 px | Montserrat (`font-sans`) |
| `font.size.h2` | `text-h2` | 24 / 29 px | Montserrat |
| `font.size.h3` | `text-h3` | 20 / 26 px | Montserrat |
| `font.size.h4` | `text-h4` | 18 / 23 px | Montserrat |
| `font.size.body` | `text-body` | 16 / 24 px | Montserrat |
| `font.size.small` | `text-small` | 14 / 21 px | Montserrat |
| `font.size.caption` | `text-caption` | 12 / 18 px | Montserrat |

- Use Shrikhand only for the wordmark and the hero heading of a page.
- Line heights are whole pixels. A fractional height leaves a 1 px seam of the
  page background between two colored sections.
- Body text is 14 px or more. Captions and labels can use 12 px.

### Spacing, radius and motion

- Spacing tokens `space.1` … `space.24` are 4 px steps. They match the default
  Tailwind scale: `space.4` is `p-4` (16 px).
- Radius: `rounded-sm` 8 px, `rounded-md` 12 px, `rounded-lg` 16 px,
  `rounded-xl` 24 px, `rounded-full`.
- Motion: `duration-fast` 120 ms, `duration-base` 180 ms, `duration-slow`
  280 ms, `ease-standard`.

## Layout

| Breakpoint | Width | Layout |
|---|---|---|
| default | 320 px and up | One column. Mobile header with the menu button. |
| `sm` | 640 px | Buttons sit side by side. |
| `md` | 768 px | Grids use 2 or 3 columns. |
| `lg` | 1024 px | Desktop header and footer. Hero has 2 columns. |
| `xl` | 1280 px | No change. |

- Page content has a maximum width of 1440 px. Side padding is 20 px, 40 px
  from `md` and 80 px from `lg`.
- No page scrolls horizontally at 320, 360, 768, 1024 or 1440 px. The header
  keeps its 16 px side padding. `e2e/landing.spec.ts` checks the landing page.

## Components

Shared components are in `src/components/Site`.

| Component | Rule |
|---|---|
| `SiteHeader` | 56 px on mobile, 64 px from `lg`. Sticky. Signed out: navigation, language switcher, "Enviar local". Signed in: also the account menu. |
| `SiteFooter` | Inverse surface. Navigation links, the language links and the legal line. The legal line has the "Privacidade" and "Termos" links. |
| `LegalDocument` | Renders a legal text from `content/legal`. Column of 760 px at most, centered in the page width. The text `h1` uses the hero heading style. Sections use `h2` (`text-h3`) and `h3` (`text-h4`). Body and lists use `text-body`; tables use `text-small` with a `line` border under each row; table cells hyphenate long words so that a table fits 320 px without horizontal scroll. Links are underlined in `action`. |
| `LanguageSwitcher` | One link per locale. The current locale has `aria-current="true"`. Each link has the `lang` attribute of its language. |
| `SubmitLocationLink` | Goes to `/location` with a session and to `/sign-in` without one. Use it for every "Enviar um local" action. |
| `SignInOptions` | The 18+ checkbox row above the Google and GitHub buttons (ADR-002): "Confirmo que tenho 18 anos ou mais". The row is 44 px high at least, and the whole row is the label. The box starts unchecked on every visit. The provider buttons stay disabled until the box is checked. A disabled provider button uses `bg-surface-sunken`, `border-line` and `text-fg-disabled`. During the sign-in, the chosen button keeps its look and shows "Autenticando…". While a GitHub return is on the page (`?code=` or `?error=`), the Google button keeps the disabled look and the page loads no Google script. The GitHub button ends the return, and then the Google button follows the 18+ box again. |
| `buttonClasses` | `primary` and `secondary`. Height 44 px (`md`) or 40 px (`sm`). Use `{ onAction: true }` on an `action` background so that the focus ring stays visible. |
| `Logo` | The C13 mark in a `brand-500` tile, then the wordmark. Tile sizes: `sm` 28 px, `md` 32 px, `lg` 36 px. `inverse` for dark surfaces. Below 360 px, `sm` shows the mark only. |

### Logo mark and icons

- The C13 mark shows 2 hands that hold a bowl of food. The art is white. The
  grains and the leaf are `brand-500`, so they read as holes in the art.
- `src/components/Site/logo-mark-paths.ts` is a copy of the vector paths of
  the mobile app. The admin has the same copy. Change the 3 files together.
- The art is 60 % of the tile width, as in the app icon. The in-app logo of
  the mobile app uses 46 %, but at 28 to 36 px the grains get lost. The owner
  chose 60 % for the web on 2027-01-01.
- `src/app/favicon.ico` holds the tile at 16, 32 and 48 px, with round
  corners. `src/app/apple-icon.png` is the 180 px iPhone icon, square,
  because iOS rounds the corners. The admin uses the same 2 files.

## Interaction and accessibility

- The target is WCAG 2.2 AA. `jest-axe` runs in the unit tests. axe-core runs
  in the browser in `e2e/landing.spec.ts`, with the contrast rules.
- Every interactive element shows a 2 px focus ring in `line-focus`, with a
  2 px offset.
- Touch targets are at least 40 px high on mobile. The language switcher is the
  exception at 28 px, which passes the 24 px minimum of WCAG 2.5.8.
- The open mobile menu covers the page. Everything outside the header is
  `inert`, so the keyboard reaches only the header and the menu. Opening moves
  the focus into the menu. Escape closes the menu and returns the focus to the
  menu button.
- Escape on the account menu closes it and returns the focus to its button.
- Links inside running text are underlined. Navigation menus and footer menus
  are not underlined. The design file cannot draw an underline, so follow this
  rule in code.
- Decorative icons have `aria-hidden="true"`. Images that carry meaning have a
  translated `alt`.
- Each page has one `h1`. The layout gives a skip link to `#main-content`.

## Language

- The site has 2 locales: `pt-BR` (default, no URL prefix) and `en` (prefix
  `/en`). `src/i18n/routing.ts` defines them.
- On the first visit, the browser language decides the locale. After that,
  the `NEXT_LOCALE` cookie keeps the choice of the language switcher.
- Every visible text is in `messages/pt-BR.json` and `messages/en.json`. Both
  files have the same keys; `src/i18n/messages.test.ts` checks this.
- Exception: the privacy policy and the terms of use are Markdown files in
  `content/legal/<locale>/`, copied from the SOT. `content/legal/README.md`
  explains the copy. The page title and description stay in the messages.
- Use `Link`, `usePathname` and `useRouter` from `@/i18n/navigation`, so that
  links keep the locale.
- Pages that still use the old layout show English text in both locales until
  their redesign.

## Content

- Write only facts that the code or the SOT confirms. The design file had
  claims that nobody confirmed. The code leaves them out:
  - the city (Blumenau, Santa Catarina);
  - "volunteer project". The SOT confirms "non-profit" since 2026-12-19
    (ADR-002), and the legal texts state it;
  - the testimonials, which are invented in the design file and Lorem Ipsum
    in the code.
- The About page replaces "Made by local volunteers" with "Locations sent by
  volunteers". The code confirms only that volunteers submit the locations.
- The sign-in sentence links "termos de uso" to `/terms` and "política de
  privacidade" to `/privacy`.
- The 4 location types come from the location form: community kitchen,
  solidarity kitchen, shelter and hospital.
- Show a testimonial only after a person gave it and an administrator
  approved it.
- Until the testimonial form has an API, the Testimonials page shows the 4
  sample testimonials of the code, and a new testimonial lives only in the
  page state. The page does not promise a review or a first-name-only display.
- A guideline or a step tells the visitor to send only what the location form
  accepts: name, type, address, telephone, the pin and 1 optional photo. The
  form has no field for opening hours, accessibility or a note. The "How it
  works" page leaves out the 3 design guidelines about these fields, and the
  review step names only the address and the contact.
- The submit page keeps the fields of the API: 1 address field, not the
  CEP, street, number, district, city and state fields of the design file.
  The page also leaves out the "Copiar" coordinate action, the separate
  review step of "Revisar e enviar" and the "5 minutes" estimate. An
  administrator reviews a location, not a volunteer.

## Images

- Export images from the design file as WebP at 2x scale. Put them in
  `public/images/<page>/`.
- `public/images/landing/app-map-phone.webp` is the node `Phone Screen` of the
  frame `Landing — 1440`. The phone frame around it is CSS.
- `public/images/landing/map-preview.webp` is the node `Hero Map` of the frame
  `Landing — 360`.
