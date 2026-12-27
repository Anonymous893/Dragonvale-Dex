# DragonVale Dex

A personal DragonVale collection tracker for desktop and mobile browsers. Built with React, TypeScript, and Vite. Everything is saved in your browser, so there is no account or server.

## Run it

```bash
npm install
npm run dev
```

Open the address Vite prints, usually http://localhost:5173. To open it on a phone on the same Wi-Fi, run `npm run dev -- --host` and use the "Network" address.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app for everyday use or editing |
| `npm run build` | Checks types and writes the finished site to `dist/` |
| `npm run preview` | Serves the finished site locally |
| `npm test` | Runs the tests for data, backups, and filters |
| `npm run images` | Lists the artwork found in `public/dragons` |

`dist/` can go on any static host, including a subfolder such as GitHub Pages.

**A single collection belongs to one browser and one address.** Opening the app at a different address or port starts a separate collection. Move between them with Export and Import.

## How the data is kept

- `src/data/dragons.json` is the roster of 992 dragons.
- `src/data/images.json` holds artwork references, separate from the roster.
- Your browser stores only what you changed, under `dragonvale-dex-v4`. Updating the roster never resets your collection.

`source.riftEligible` says whether a dragon can enter the Rift. It sets the Rift progress total and the "Missing Rift" filter. It does not mean Rift-exclusive.

### Event tags

The dataset is sorted into a couple of event categories. To add a category, add it to `AVAILABILITY_CATEGORIES` in `src/types.ts`.

### Import and export

Import accepts three kinds of file:

- **A backup from this version.** You can combine it with your collection or replace your collection with it.
- **A backup from versions 1 to 3.** Dragons are matched to the roster and your progress is kept.
- **A dragon list shaped like `dragons.json`.** It adds new dragons and updates elements, hints, and event tags. Tags are added, never removed, and ownership is not touched.

Data from an earlier version in the same browser is picked up automatically, and the old copy is left alone.

## Artwork

`public/dragons` has baby pictures for 991 of the 992 dragons, taken from the [DragonVale wiki](https://dragonvale.fandom.com). Dragons without artwork show an egg in their element colors.

The pictures are stored with the app because the wiki refuses to load them inside other sites. The artwork belongs to the game's owners.

To add or change pictures, either:

- open a dragon, choose "Edit name, elements, and artwork", and paste an address, or
- put files in `public/dragons` named by dragon id, such as `Blue_Fire_Dragon.webp`, then run `npm run images`. Add `Blue_Fire_Dragon_large.webp` if you want a bigger picture in the detail view.

WebP or AVIF at 128 to 256 pixels and 20 to 40 KB works best. Images load as you scroll. Files in `public/dragons` are cached after their first load in the built app; images on other sites use the browser's normal cache.

**This is a fan project and is not affiliated with DECA Games.**