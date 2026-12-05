# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Assignment 4

The public Projects, Services, and References pages read from the backend.
Set `VITE_API_URL` to the API base ending in `/api`; the default is the existing Render backend.
For local development, copy `.env.example` to `.env`, start the backend, and run:

```sh
npm ci
npm run dev
```

Run the Cypress suite against local frontend and backend instances and a test database:

```sh
npx cypress install
npm run test:e2e
```

On Render, use `npm ci && npm run build` with publish directory `dist`.
Keep the `/*` to `/index.html` rewrite so routes such as `/admin/projects` work on refresh.
