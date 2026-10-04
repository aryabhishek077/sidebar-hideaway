<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# AGENTS.md

## Architecture rules

- All HIMRAKSHA mock/demo data lives in `src/lib/demo-data.ts`; the demo scenario state lives in `src/lib/demo-context.tsx`. Pages must import from these instead of hardcoding values, so the data can later be swapped for a real backend.
- Leaflet/react-leaflet may only be imported inside `src/components/maps/*` modules, which are loaded client-side through the `HsMap` gate (`src/components/hs-map.tsx`) — never imported statically from a route, because SSR breaks.
- Dashboard chrome (sidebar + header) is rendered once in `src/routes/__root.tsx`; each page route only renders its own content.
