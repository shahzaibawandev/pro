<!-- Licensed under Spatial Sites key SS-147-HZDR2U. Redistribution prohibited. https://spatialsites.co/licence -->
# Make your own pictures

Spatial Property Management comes with every picture its page uses, and with the prompts that made them: `site/tools/ASSETS.md` has each group of pictures with the style line it was made with and a prompt for every picture. To show your own business, keep each prompt's style and framing and change only what it shows.

## How to make the set

1. Open `site/tools/ASSETS.md` and read how the page uses each group.
2. In ChatGPT, or any image tool that keeps a transparent background and edits a picture in place, start one chat per group, send its style line first, then each prompt with your own subject in it. Where a prompt says to edit a picture, edit that picture in the same chat, so the two line up.
3. When the set is done, ask for it as a zip: "Give me every picture as a PNG with the name I gave it, in a zip under 30 MB. If they come to more than that, split them across several zips, each under 30 MB." Coding agents limit how much one upload can carry, and a zip makes the whole set one file.
4. Give the zip to your coding agent with the message at the end of this sheet.

## The pictures (26)

Each one replaces the picture with the same name. Sizes are the originals'.

- `site/tools/source/door-tall/closed.webp`: 1024 × 1536 px
- `site/tools/source/door-tall/open.webp`: 1024 × 1536 px
- `site/tools/source/door/closed.webp`: 1536 × 1024 px
- `site/tools/source/door/open.webp`: 1536 × 1024 px
- `site/tools/source/key.webp`: 1254 × 1254 px, transparent background
- `site/tools/source/life/bedroom.webp`: 1536 × 1024 px
- `site/tools/source/life/handover.webp`: 1536 × 1024 px
- `site/tools/source/life/kitchen.webp`: 1536 × 1024 px
- `site/tools/source/life/linen.webp`: 1536 × 1024 px
- `site/tools/source/life/welcome.webp`: 1536 × 1024 px
- `site/tools/source/room-tall/after.webp`: 1024 × 1536 px
- `site/tools/source/room-tall/depth.webp`: 1024 × 1536 px
- `site/tools/source/room-tall/key.webp`: 1024 × 1536 px
- `site/tools/source/room-tall/night.webp`: 1024 × 1536 px
- `site/tools/source/room-tall/staged.webp`: 1024 × 1536 px
- `site/tools/source/room-tall/tired.webp`: 1024 × 1536 px
- `site/tools/source/room/after.webp`: 1536 × 1024 px
- `site/tools/source/room/depth.webp`: 1536 × 1024 px
- `site/tools/source/room/key.webp`: 1536 × 1024 px
- `site/tools/source/room/night.webp`: 1536 × 1024 px
- `site/tools/source/room/staged.webp`: 1536 × 1024 px
- `site/tools/source/room/tired.webp`: 1536 × 1024 px
- `site/tools/source/views/autumn.webp`: 1536 × 1024 px
- `site/tools/source/views/spring.webp`: 1536 × 1024 px
- `site/tools/source/views/summer.webp`: 1536 × 1024 px
- `site/tools/source/views/winter.webp`: 1536 × 1024 px

## Then give them to your coding agent

> Unzip the pictures I have attached into `site/tools/source`, each into the folder site/tools/ASSETS.md names for it, replacing the pictures with the same names. Then run `node site/tools/prepare.mjs`, which lines them up and makes the page's pictures from them. Check the page at 1440 and 390 pixels wide and tell me which pictures still look out of place.
