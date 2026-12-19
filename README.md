# ili E-Commerce

An e-commerce project for discovering products and managing an online shopping experience.

## Features

- Browse products and categories supplied by [DummyJSON](https://dummyjson.com/).
- Browse category pages at `/categories/:categorySlug`; the existing `/shop?category=<slug>` links also work.
- Filter products by category and maximum price, sort them, and switch between grid and list views.
- View featured categories and new products on the home page.
- View product details at `/products/:productId`, including an image gallery, availability, and related products.

This project is a work in progress. The cart, wishlist, and profile pages are placeholders, and cart/favorite actions are not yet connected.

## Tech stack

React, TypeScript, Vite, React Router, TanStack Query, and CSS Modules. Tests use Vitest and React Testing Library.

## Getting started

Use Node.js 24 and npm. The app fetches product data from DummyJSON, so an internet connection is needed to browse products.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite in your browser.

## Commands

| Command            | Description                                          |
| ------------------ | ---------------------------------------------------- |
| `npm run dev`      | Start the development server.                        |
| `npm run build`    | Type-check and create a production build in `dist/`. |
| `npm run preview`  | Preview the production build locally.                |
| `npm run lint`     | Run ESLint.                                          |
| `npm test`         | Run Vitest in watch mode.                            |
| `npm run test:run` | Run tests once.                                      |

GitHub Actions runs `npm run test:run` on pull requests.
Browser-environment tests use jsdom's local storage, including on Node versions
that expose an experimental `localStorage` global.

## GitHub Pages deployment

In the repository's **Settings → Pages**, set **Source** to **GitHub Actions**.
The deployment workflow builds and publishes `dist/` when changes are pushed
to `main`; it can also be started manually from the Actions tab. The site is
available at `https://iliyanavi.github.io/ili-e-commerce/` after deployment.

Vite's base path and the router basename support hosting under `/ili-e-commerce/`.
GitHub Pages serves `public/404.html` for direct visits to nested routes; it
redirects to the app, which restores the original path, query, and fragment.
This requires JavaScript, and the initial response for a nested route is a 404.
If the repository name or hosting path changes, update the base in
`vite.config.ts` and the redirect target in `public/404.html`.

## Project structure

- `src/pages/` contains route pages.
- `src/features/` contains feature-specific components, product API calls, and hooks.
- `src/shared/` contains reusable components and utilities. See the [shared components guide](src/shared/components/README.md).
- `src/styles/` contains shared design tokens.
