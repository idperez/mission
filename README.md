# MISSION Community Church

Website redesign prototype built with Astro and Tailwind CSS.

## Local development

Use Node.js 24 and npm. From the project root, run the following commands.

```sh
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321). Edit the homepage in
`src/pages/index.astro`, the shared HTML in `src/layouts/BaseLayout.astro`,
and global styles in `src/styles/global.css`.

## Production build

Run `npm run build` to generate the static site in `dist/` and
`npm run preview` to serve that build locally.
