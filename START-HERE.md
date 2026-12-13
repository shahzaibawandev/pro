# Kit 147: Spatial Property Management

## The short way

Drag this folder into Claude Code, Codex, Cursor or whichever coding agent you use, and say:

> Build this site

That is it. The agent reads `AGENTS.md` and `CLAUDE.md` in this folder on its own, finds the finished page in
`site/`, and gets on with it. Drag the folder rather than the zip: most agents will not look inside a zip.

To make it yours, say what you want in the same breath: "Build this site, call it Halden Joinery, and make the
accent colour a deep green." It will change the copy and the colours for you.

## What you can change

Customisation level: Brandable. You can easily change the branding, copy, colours, sections and calls to action. The pictures or models the page is built around come with the kit; to show your own products instead, you make new ones at the same sizes.

Easy to change with AI:
- The business's name, every scene's kicker, headline and line, the services, the questions and the small print, all in assets/data.js
- The listing card, the guests' messages, the example nightly rate for each month and the example monthly statement
- The free income report's questions and answers, and where its form sends
- The mark, one path in assets/data.js that the bar, the footer and the favicon draw
- The colours and type, in assets/style.css

Requires replacement media:
- Your own property: a front door closed and open, and one room let, staged, at night and after a stay, from one camera, made with tools/PROMPT-PACK.md
- A flat key of the room's window and a depth map, from the same pack
- Then tools/prepare.mjs to line the room's states up, cut the window and find where the door opens

Each scene moves between photographs of one room taken from one camera, so the states line up and the window can show any season. Spatial Property Management is invented, and every figure on the page is labelled as an example until you set EXAMPLE to false.

To make your own pictures, open PICTURES.md: it lists every picture the page is built around, with its size and a line to ask an image tool for it.

The kit's page says the same, with how the three levels compare: https://spatialsites.co/kits/spatial-property#change

## If you would rather do it by hand

The page is plain HTML, CSS and JavaScript with no build step. Run `cd site && npm run dev` and open
http://localhost:5173, or open `site/index.html` in a browser. `GUIDE.md` says where each thing on the page is
changed.

## Tool specific prompts, if you want more control

| Tool | File | Where to paste | Recommended model |
| --- | --- | --- | --- |
| ChatGPT | prompts/chatgpt-sites.md | Codex or ChatGPT Work, not the plain chat window | Set in config |
| Claude Code | prompts/claude-code.md | Terminal in this folder | Set in config |
| Cursor | prompts/cursor.md | Agent panel, this folder open | Set in config |
| Lovable | prompts/lovable.md | Knowledge file first, then chat | Default agent |
| Replit | prompts/replit.md | Agent, after uploading the folder | Default agent |

Copy: written for a fictional business as a demonstration. Replace every name, headline and figure with your own before launch.
Licence: see LICENSE.txt. This copy is for personal, non-commercial use only. Commercial use needs the kit licence, which comes with buying the kit or downloading it on a plan. Make this copy commercial: https://spatialsites.co/kits/spatial-property/commercial?t=eyJ2IjoiU1MtMTQ3LUhaRFIyVSIsImUiOjIxMTIwMjI0NjB9.ijMT0T5bfUKvQcCv8u6UBI307PsOZhsSmzsU2Jv8L1k
