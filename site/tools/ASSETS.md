<!-- Licensed under Spatial Sites key SS-147-HZDR2U. Redistribution prohibited. https://spatialsites.co/licence -->
# Spatial Property Management: the pictures

Every picture the page is built from, where it lives, and what `node tools/prepare.mjs` does with it. The prompts that
made them are in `tools/PROMPT-PACK.md`, all in one chat.

| Source | What prepare does | What the page does with it |
| --- | --- | --- |
| `source/door/closed`, `source/door/open` | Writes both; finds the doorway from where the two differ | The hero, the door opening into the flat, and the free income report |
| `source/room/staged` | Writes it: every other state is lined up on it | Staged and listed, the seasons, the statement |
| `source/room/tired`, `night`, `after` | Lines each up on the staged room by its edges, keeping a fit only when it clearly beats leaving it in place | The long let, the guests at night, the room after a stay |
| `source/room/key` | Lines it up, then turns its magenta into the window's mask and measures the window | Where the season's view shows |
| `source/room/depth` | Lines it up and writes it as grey | How far each part of the room moves under the pointer |
| `source/views/spring`, `summer`, `autumn`, `winter` | Writes each at 1280 wide | The view behind the glass for each month |
| `source/key` | Cuts it out from its background, trims it and finds the ring it hangs from | The key on the hero |
| `source/life/*` | Writes each at 1400 and 760 wide | How it works, the services and the closing offer |

`room-tall` and `door-tall` are the same pictures made upright, for phones held upright, and go through the same steps.
Everything the page loads is in `assets/img`, and `assets/art.js` lists what was measured (the window, the doorway and
the key's ring).
