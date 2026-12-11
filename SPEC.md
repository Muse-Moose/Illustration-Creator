# Illustration Creator — Spec v1

Approved 2026-12-11. Personal project.

## Build

A tool that runs locally on a laptop and makes flat illustrations. It covers two needs:

- work pages: cards, hero sections and images that break up long text
- portfolio case studies

Everything happens on one screen, with no navigation. It has a single user (the owner) and no logins.

## Content

- **Library (left panel)**
  - "My scenes" (saved scenes) sits at the top, followed by ready-made scenes and objects.
  - One search box does both jobs: searching the library and describing a new scene.
- **Canvas (centre):** the illustration. It takes about 60% of the width.
- **Options (right panel)**
  - Up to 3 colour pickers.
  - Options for the selected part: person, skin tone, hair, expression, outfit, accessories, pose, props and background.
- **Toolbar**
  - Save.
  - Export as SVG or PNG. PNG comes at 400, 800 or 1600px on the long side.
  - Transparent or solid background.
  - Copy or download.

## Constraints

- One screen: library on the left, canvas in the middle, options on the right.
- Both side panels can be collapsed, so the canvas fills the screen.
- Laptop and desktop only.
- Flat style only in v1. 3D is on the roadmap.
- No paid services. Describing a scene uses keyword matching against tagged parts.
- All art is SVG built in code. Every shape is tagged by role, such as skin, hair, accent or neutral.

## Style

**Interface.** Quiet, neutral, minimal and clean. The illustration is the only colourful thing on screen. Options appear only when they're needed.

**Illustrations.** An original flat, outlined style that learns from how BYOS draws (changed 2026-12-11; no BYOS artwork is copied):

- flat fills with no shading, gradients or shadows
- one thin near-black outline around every part (about 1.9px on a 480px figure, measured from the reference vectors), the same width everywhere at any scale
- outlines follow each part's silhouette only, so limbs never show seams; a part that overlaps another (a hand over a sleeve, an arm over a body) gets a line where it overlaps
- body parts drawn as real vector contours: tapered arms and legs with a calf curve, hands with a thumb, a jaw and ears
- slim proportions and simple line faces: brows, a small nose, dot eyes and a mouth that shows expression
- mostly neutral colours, with the chosen colours used as accents

**People reflect Singapore:**

- children, adults and older adults
- a range of skin tones and hair
- hijab, glasses, wheelchair, walking stick and uniforms
- a set of expressions: happy, neutral, thinking, worried and surprised

## Behavior

1. **Start a scene.** Pick one from the library, or describe one (for example, "social worker talking to an older client"). The tool builds a matching starting point.
2. **Pick up to 3 colours.** The illustration updates straight away. The colour rules:
   - Chosen colours go on things that could be any colour: clothing accents, props and background shapes.
   - Skin, hair, wood, plants and paper keep their natural colours.
   - Greyscale, beige and brown cover the neutral parts.
   - Contrast is checked automatically. If a colour would disappear against what's behind it, its shade is adjusted.
   - With only 1 or 2 colours, the tool makes lighter and darker versions to fill the gaps.
3. **Adjust.**
   - Swap the options for any part.
   - Drag, resize, flip or reorder parts on the canvas.
4. **Export.** Copy or download SVG, or PNG at 400, 800 or 1600px.
5. **Save** scenes to reopen later.
   - Scenes are stored in the browser, and can be backed up to a file.
   - A warning appears before closing with unsaved changes.

### Starting library

- **Everyday**
  - People: working at a laptop, meeting, on the phone, presenting, waving.
  - Objects: document, calendar, lock and shield, chart, phone, plant, rocket.
  - Settings: office, home, clinic, outdoors.
  - Abstract backgrounds.
- **LPA and deputyship:** older adults with family or carers, the person giving the LPA and the person they choose to act for them, legal forms, signing, a certificate with a seal, a home.
- **AI transcription:** a social worker and client in conversation, a microphone, speech turning into text, a summary document, an AI sparkle mark, a case file.

### First milestone

1. The character system: body, faces, hair, skin tones and outfits.
2. The colour engine.
3. Two or three case study scenes.

Widen the library after that.

## Avoid

- No AI image generation or paid services in v1.
- No drawing tools: no pen, brush or point editing. You arrange and swap parts.
- No endless options: each part has a curated set of choices.
- No more than 3 colours, and no lessons in colour theory.
- No gradients, drop shadows or textures, in either the illustrations or the interface.
- No tabs inside tabs, and no extra screens.
- No accounts, logins or cloud storage.
- No photorealism, and no faces that look like real people.
- No copying of artwork from unDraw, BYOS or any other library.

## Roadmap (later)

- A 3D style for personal projects: objects first, maybe people.
- More flat styles and reference libraries.
- AI for scene descriptions, if keyword matching falls short.
- Sharing with colleagues.
