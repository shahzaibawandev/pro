# Spatial Property Management: the page and how to change it

A site for a short-let manager whose job is to win landlords, Spatial Property Management (our own fictional
company). The page is one flat played as a film of eight scenes. One scroll, swipe or arrow key moves one scene, and
the move plays to its end whatever else arrives: a long trackpad glide or a wheel spun hard still moves one scene,
and a fresh gesture is needed once it has landed. So a visitor from an advert sees every scene, in order, at their
own pace.

1. **The door.** A Georgian front door at dusk, the key swinging on its ring as the pointer passes. The offer and the
   free income report are on the first screen.
2. **The long let.** The key turns, the door opens and the camera goes in through it, onto the flat as it is let
   today. Gold points name what wears landlords down (empty weeks, late rent, calls at all hours, wear and tear, new
   rules); pointing at one lights that part of the room.
3. **Staged and listed.** A wipe of light stages the room. A viewfinder follows the pointer and a click takes the
   listing photo into the phone card beside it.
4. **Priced every night.** The camera leans to the window and the view behind the glass turns through the seasons
   as the example nightly rate follows. Drag through the year, or leave it to run.
5. **Guests looked after.** The lamps come on and guests' messages arrive, answered, the last at two in the morning.
6. **The turnover.** Morning, after a stay. The visitor wipes the room clean with the pointer (or a finger side to
   side), or presses Do it for me.
7. **Your monthly report.** The room sinks into an example statement that adds itself up.
8. **Free income report.** Back at the front door, open now, with three questions (the kind of property, the
   bedrooms, where it is) and where to send the report.

Below the film: how it works in three steps, what is taken care of, who it suits and what is agreed before anything
starts, three empty places for landlords' own words, questions answered, and the offer again.

Every figure on the page (the nightly rates and the statement) is labelled as an example while `EXAMPLE` is true, and
the form says plainly that nothing was sent until it is connected.

## Where each thing is changed

- **The words.** `SCENES` and `COPY` in `assets/data.js`: each scene's kicker, headline and line (`touch` is the line
  a touch screen reads where it differs), the listing card, the guests' messages and every line below the film.
  `BRAND` is the name. `STEPS`, `SERVICES`, `FIT`, `FAQ` and `REVIEWS` are the sections below.
- **The figures.** `MONTHS` (each month's season and example rate) and `STATEMENT` (the example statement) in
  `assets/data.js`. Set `EXAMPLE` to false only once they are your own.
- **The free income report.** `QUIZ` in `assets/data.js` holds the questions and their answers. `STORE.leadUrl` is
  where the form sends: an address that takes a POST of the answers, name, email, phone and whether they asked for
  updates. Left blank, it says plainly that nothing was sent. `STORE.phone` and `STORE.whatsapp` add Call and WhatsApp
  buttons to the closing offer.
- **The points in the long let.** `pins` on the second scene: each one's name, line and where it sits in the picture
  as shares of its width and height (`wide` for the landscape pictures, `tall` for the upright ones phones get).
- **The mark.** `MARK` in `assets/data.js`: one path that the bar, the footer and the favicon draw.
- **Colours and type.** The tokens at the top of `assets/style.css`. Instrument Serif and Instrument Sans are in
  `assets/fonts`.

## The pictures

Every picture was made from the one message in `tools/PROMPT-PACK.md`, in one chat: the front door closed and open,
one room as a tired long let, staged, at night and after a stay, all from one camera, a flat key of its window and a
depth map, the same set upright for phones, the view through the window in four seasons, the key on its ring and five
pictures for the sections below. The sources are in `tools/source`, and `tools/ASSETS.md` lists each one and what
happens to it. To show your own property, make the staged room first, then every other state from it with the same
camera, so only what the state needs changes. Put them in `tools/source` under the same names, then run
`node tools/prepare.mjs` from the `site` folder (it needs Node and the sharp package, `npm i sharp`). It lines each
state up on the staged room, turns the key into the window's mask, finds where the door opens and writes everything
the page loads into `assets/img`, with what it measured in `assets/art.js`.

## Motion

Someone who has asked for less movement gets each scene by a short crossfade, with no swinging key, no tilt under the
pointer and the messages all at once. Without WebGL the scenes still change, as plain crossfades. Without script the
page shows the front door and everything below the film.
