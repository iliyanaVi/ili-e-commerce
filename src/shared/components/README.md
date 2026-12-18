# Shared components

All components live in `src/shared/components/<Name>/` and use CSS Modules with
the design tokens from `src/styles/tokens.css`.

## Layout primitives

### `Container`

Centers content, max width `120rem`, with responsive side padding
(1rem → 2rem → 3rem → 4rem at the `sm`/`md`/`lg` breakpoints).

### `Grid`

Responsive list grid. Columns auto-fill based on `minItemWidth` (no media
queries needed) and collapse to one column on narrow screens. Renders a `<ul>`,
so children must be `<li>`.
Set `equalRows` when every row should have the same height, such as a product grid.

```tsx
<Grid minItemWidth="16rem" gap="1.5rem" aria-label="Products">
  {products.map((p) => (
    <li key={p.id}>
      <Card product={p} onAddToCart={add} onToggleFavorite={toggle} />
    </li>
  ))}
</Grid>
```

### `Stack`

Flex layout with consistent spacing. `direction="column"` (default) or
`"row"` (wraps when space runs out).

```tsx
<Stack gap="0.5rem" direction="row">
  …
</Stack>
```

## Components

### `FlashNotication`

The app renders one global notification host. Call `showFlashNotification` from
any component or other client code:

```tsx
import { showFlashNotification } from "@/shared/components/FlashNotication/flashNotificationStore";

showFlashNotification({ message: "Added to cart.", variant: "success" });
```

Variants are `success`, `error`, `info` (the default), and `warning`.
Notifications stack with the newest above the oldest and disappear individually
after three seconds; each can also be dismissed manually. Errors are announced
as alerts; other variants use a polite status announcement. Do not include
actions that require a response or essential information in a temporary
notification. Expiring notifications fade and collapse during their final
250ms; this transition is disabled when reduced motion is requested.

### `CategoryBanner`

Reusable shop banner with a page heading and description, used by the shop and
category pages.

### `Button`

| Prop                                    | Notes                                                 |
| --------------------------------------- | ----------------------------------------------------- |
| `isPrimary`                             | Filled (primary) vs. outlined (secondary)             |
| `disabled`                              | Dimmed, `not-allowed` cursor                          |
| `isLoading`                             | Disables the button and sets `aria-busy` (no spinner) |
| `clickHandler`, `className`, `children` |                                                       |

### `AddToCartButton`

| Prop           | Notes                                                |
| -------------- | ---------------------------------------------------- |
| `onClick`      | Required                                             |
| `productTitle` | Adds the accessible name "Add {title} to cart"       |
| `isLoading`    | Shows a spinner and "Adding…", disabled, `aria-busy` |
| `disabled`     | Greyed out using the disabled tokens                 |

### `Card`

Product card (`<article>`): the card links to the product page. Favorite and
add-to-cart buttons appear when their callbacks are provided.

| Prop                              | Notes                                     |
| --------------------------------- | ----------------------------------------- |
| `product`                         | `Product` from `features/products/types`  |
| `ratingCount`                     | Optional; shown as `(318)`                |
| `isFavorite`                      | Fills the heart; sets `aria-pressed`      |
| `isAddingToCart`                  | Puts the cart button in its loading state |
| `disabled`                        | Disables favorite and cart actions        |
| `variant`                         | `default`, `shop`, or `shop-list` layout  |
| `onAddToCart`, `onToggleFavorite` | Optional; receive the product             |

## States

| State    | Behavior                                                                            |
| -------- | ----------------------------------------------------------------------------------- |
| Hover    | Color change (disabled buttons are excluded)                                        |
| Active   | Darker background (primary/cart buttons) / slight scale (favorite)                  |
| Focus    | `:focus-visible` 2px outline with offset                                            |
| Disabled | `not-allowed` cursor; disabled tokens (cart, favorite) or 60% opacity (`Button`)    |
| Loading  | Disabled + `aria-busy="true"`, `progress` cursor; spinner on `AddToCartButton` only |

Animations are reduced under `prefers-reduced-motion`.

## Accessibility

- Native `<button>`, `<article>`, `<ul>/<li>` elements.
- Icon-only controls have `aria-label`; decorative SVGs are `aria-hidden`.
- The favorite toggle uses `aria-pressed`; rating uses `role="img"` with a
  full text label.
