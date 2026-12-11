# Illustration Creator

A personal tool that runs on your own computer and makes flat illustrations for work pages and portfolio case studies. Pick a ready-made scene or describe one, choose up to 3 colours, adjust it, then export it as SVG or PNG.

See [SPEC.md](SPEC.md) for the agreed scope.

## Run it

```sh
npm install
npm run dev
```

Then open the local address it prints, usually http://localhost:5173.

## How it's built

- **Colour engine** (`src/engine/color.ts`) turns your 1–3 colours into a full palette. Every shape names a role, such as skin, hair, accent or neutral, never a raw hex value. That's why a face never turns purple.
- **People** (`src/art/character.tsx`) are drawn in code from a pose skeleton, so any outfit, hair or accessory works with any pose.
- **Objects** (`src/art/props.tsx`) and **scenes** (`src/library/scenes.ts`) are also code-built SVG.
- **Describe** (`src/library/describe.ts`) matches your words to tagged scenes, people, poses and objects. It uses no AI and no paid services.
- **Saving** keeps scenes in your browser's storage. Use **Back up** to download a file copy.

## Shortcuts

| Key | Action |
|---|---|
| ⌘S | Save |
| ⌘Z / ⇧⌘Z | Undo / redo |
| Arrow keys (⇧ for 10px) | Move the selected item |
| F | Flip |
| ] / [ | Bring forward / send backward |
| ⌘D | Duplicate |
| Delete | Remove |
| Esc | Deselect |
