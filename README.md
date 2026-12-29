# juandk.com

Juan's portfolio, built with Astro. The look and the reasons behind it are in [design-system/DESIGN.md](design-system/DESIGN.md).

## Run it

```bash
pnpm install
pnpm dev      # http://localhost:5200
pnpm build    # type check, then build to dist/
```

Storybook has its own dependencies:

```bash
pnpm --dir design-system install
pnpm storybook
```

## Change the content

| What | Where |
| --- | --- |
| Name, bio, links | `src/config/site.js` |
| Projects, experience, skills, awards, menu | `src/collections/*.json` |
| Articles | `src/content/writing/*.md` |
| Images and CV | `public/` |

A project without a URL shows "Coming Soon" instead of a link.

## Environment variables

Copy `.env.example` to `.env`. All values are optional. Analytics load only when their ID or key is set, so set them where the site is deployed.
