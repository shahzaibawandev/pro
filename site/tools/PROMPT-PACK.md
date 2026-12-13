<!-- Licensed under Spatial Sites key SS-147-HZDR2U. Redistribution prohibited. https://spatialsites.co/licence -->
# Spatial Property Management: prompt pack (every picture the site needs)

One flat and its front door in matched states, the views through its window in four seasons, a key, and five
pictures for the service sections, in **one ChatGPT chat** from one message (work mode runs it through without
stopping). Paste the whole block below as the first message, with nothing attached. If ChatGPT stops part way, it
names the last file it made and you reply "continue" in the same chat. Never open a new chat.

What the site does with them:

- **The door.** The page opens on the front door at dusk with the key hanging in front of it. The first swipe turns
  the key, the door opens (closed crossfades to open, so the two must be the same photograph) and the camera goes in.
- **The room.** Every scene after that is the same living room from the same camera: tired as a long let, staged and
  guest-ready, at night with a guest in, the morning after, and back to ready. The page crossfades and wipes between
  them, so they must line up exactly. The depth map lets the room shift in depth under the pointer, and the key
  (window glass flat magenta) lets the page put any season's view behind the glass.
- **The views.** The street outside the window in four seasons, drawn behind the glass as the pricing scene runs
  through a year.
- **Phones.** The room and the door again in an upright framing, so a phone gets a whole picture rather than a sliver.

The page draws every word, price, calendar, message and phone screen, so none of them is in the pictures. When the
zips come back, put each folder under `tools/source` and run `node tools/prepare.mjs` from the `site` folder.

```
SPATIAL PROPERTY PICTURE PACK: one flat and its front door photographed in matched states, the view from its window in four seasons, a key, and five interiors. 26 pictures. Run all of it without asking me anything.

THE FLAT (the same flat in every room picture)
A bright, premium first-floor flat in a Georgian townhouse in a UK city, styled for short stays. The living room, seen from the doorway at standing height: warm oak floor, off-white walls with a simple cornice, a deep forest green velvet sofa on the left, a round oak coffee table on a cream wool rug, a small round dining table with two chairs near a tall sash window on the right that fills the right third of the frame, a brass floor lamp, linen cushions, a few books, one framed abstract print. The window shows the street outside clearly. Photographic, a real home, large soft natural light from the window, interiors-magazine quality, no people.

THE FRONT DOOR
The front door of the same Georgian townhouse at dusk, seen straight on from the pavement: a glossy deep forest green panelled door with a brass knocker and brass letterbox, a fanlight above, two lit lanterns either side, three stone steps, railings, the stucco front around it. The door is centred in the frame.

RULES FOR EVERY PICTURE
1. One image generation per picture. Never draw several on one sheet.
2. The size given, straight from the generation. Never crop, upscale, pad, stretch or add blurred panels.
3. Make room/staged.png first, then every other room picture from it as an edit: exactly the same camera, the same walls, window, floor and furniture positions, only what the job says changes. Make room-tall/staged.png from room/staged.png (same flat, same styling, upright framing), then every other room-tall picture from it as an edit. Make door/closed.png, then door/open.png from it as an edit; door-tall the same way.
4. No text, no logos, no brand names, no numbers, no signs, no screens showing anything, no watermarks. No faces.
5. Keep the window's frame and glass in exactly the same place in every room picture of a set.

THE 26 JOBS (file | size | what)
Room, landscape (1536 x 1024), all from the same camera:
1. room/staged.png | 1536 x 1024 | The flat as described, guest-ready, morning daylight. A throw folded on the sofa arm, fresh flowers on the dining table.
2. room/tired.png | 1536 x 1024 | The same room as a tired long let: bare scuffed magnolia walls, no rug, no art, no flowers, a dated brown sofa where the green one is, a cheap flat-pack table, two cardboard boxes, a bare bulb, grey flat light. Same walls, window and floor.
3. room/night.png | 1536 x 1024 | The same staged room at night with a guest staying: the lamps lit warm, candles on the table, the window dark blue with the street lights outside, a book open on the sofa. Cosy and premium.
4. room/after.png | 1536 x 1024 | The same staged room the morning after a stay: throw and cushions rumpled on the sofa, two used mugs and a plate on the coffee table, the rug kicked up at one corner, a towel over a chair. Same daylight as staged.png.
5. room/key.png | 1536 x 1024 | Exactly room/staged.png with the window glass painted pure magenta #FF00FF (only the panes, not the frame or glazing bars) and everything else pure green #00FF00. No shading, no other colours.
6. room/depth.png | 1536 x 1024 | A depth map of room/staged.png: smooth greyscale, nearest surfaces white, farthest black, no texture, exactly aligned to the photograph.

Room, upright (1024 x 1536), the same flat in an upright framing, all from the same camera:
7. room-tall/staged.png | 1024 x 1536 | The same room and styling framed upright: the sofa in the lower left, the window filling the upper right, the rug and coffee table in front.
8. room-tall/tired.png | 1024 x 1536 | As job 2, from room-tall/staged.png.
9. room-tall/night.png | 1024 x 1536 | As job 3, from room-tall/staged.png.
10. room-tall/after.png | 1024 x 1536 | As job 4, from room-tall/staged.png.
11. room-tall/key.png | 1024 x 1536 | As job 5, from room-tall/staged.png.
12. room-tall/depth.png | 1024 x 1536 | As job 6, from room-tall/staged.png.

Views, landscape (1536 x 1024): what you see through the window, straight on at first-floor height, no window frame: a leafy Georgian street with one big plane tree in front and the townhouses opposite. The same tree and the same houses in all four.
13. views/spring.png | 1536 x 1024 | Spring morning, fresh pale leaves and blossom, soft sun.
14. views/summer.png | 1536 x 1024 | High summer afternoon, full green canopy, warm sun.
15. views/autumn.png | 1536 x 1024 | Autumn dusk, orange and gold leaves, low warm light.
16. views/winter.png | 1536 x 1024 | Winter evening, bare branches with a light dusting of snow, lit windows opposite.

Front door:
17. door/closed.png | 1536 x 1024 | The front door as described, closed, at dusk.
18. door/open.png | 1536 x 1024 | Exactly door/closed.png with the door swung open inwards, a warm lit hallway with an oak floor beyond. Same camera, same light outside.
19. door-tall/closed.png | 1024 x 1536 | The same front door framed upright, closed, at dusk, the door centred with the steps at the bottom.
20. door-tall/open.png | 1024 x 1536 | Exactly door-tall/closed.png with the door open onto the warm hallway.

The key:
21. key.png | 1024 x 1024 | One brass door key on a brass ring with a deep forest green leather fob, hanging straight down from the ring, seen straight on, centred, studio lit, on a transparent background. The fob is plain, with no text or marks.

Interiors for the service sections (landscape, 1536 x 1024, the same flat's style: oak, off-white, forest green, brass, linen):
22. life/bedroom.png | 1536 x 1024 | The flat's bedroom made up hotel-style: crisp white linen, a green velvet headboard, folded towels at the foot of the bed, a bedside lamp lit.
23. life/kitchen.png | 1536 x 1024 | The flat's kitchen: deep green cabinets, oak worktop, brass taps, a bowl of lemons, morning light.
24. life/linen.png | 1536 x 1024 | Close up of freshly folded white towels and linen stacked on the end of the made bed, soft light.
25. life/welcome.png | 1536 x 1024 | A welcome tray on the kitchen worktop: a pot of coffee, two cups, fresh pastries, a small plant and a blank folded card with nothing written on it.
26. life/handover.png | 1536 x 1024 | Two hands at an open front door passing a brass key on a green leather fob, seen close, no faces, warm evening light.

CHECK EACH ONE BEFORE SAVING
Every room picture of a set: the window, walls, floor and furniture are where they are in its staged.png (lay it over the reference to check), and only what the job says has changed. Every key: only the two flat colours, the magenta exactly on the glass. Every depth map: smooth, aligned, no texture. The door pair: identical except the open door and the light behind it. key.png: a real transparent background. Nothing in rule 4 appears anywhere. If any of it is wrong, generate again (up to two more tries). If it is still wrong, keep the closest and list it in NOTES.txt.

OUTPUT
- Save the 26 pictures as PNGs under exactly the names given, in the folders room, room-tall, views, door, door-tall, life, with key.png at the top.
- Make a contact sheet, contact-sheet.png: every file as a labelled thumbnail on one page.
- Put them in zip files of no more than 30 MB each: spatial-property-part-1.zip, spatial-property-part-2.zip and so on, keeping the folders. If a zip would be over 30 MB, start the next one. Never split one file across two zips.
- Add NOTES.txt and contact-sheet.png to the last zip: each file, its pixel size, and any file that did not pass the check.
- Before zipping, open every PNG and confirm it is the size given and complete (not cut off). Regenerate any that are not.
- If you cannot put the full-size generated images themselves into the zips (only previews, or a sheet you would have to cut up), do not crop or upscale anything. Stop and tell me.
- If you stop for any reason, give me the zips of what is finished so far and the list of what remains. When I say "continue", carry on from the next job.

Start now with job 1 and keep going until all of it is done.
```
