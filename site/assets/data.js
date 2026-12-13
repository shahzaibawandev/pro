// Licensed under Spatial Sites key SS-147-HZDR2U. Redistribution prohibited. https://spatialsites.co/licence
// Every word, scene, price and link on the page. Change them here; the page follows.
// Spatial Property Management is a fictional short-let manager, made for this demonstration: its figures are examples.

export const BRAND = { name: "Spatial", line: "Property Management", full: "Spatial Property Management" };

// While true, every figure on the page says it is an example. Set it to false once the figures are your own.
export const EXAMPLE = true;
export const CURRENCY = "£";

// Where the free income report form sends (a POST of its fields), and the ways to reach you. Left blank, the form says
// plainly that nothing was sent, and the phone and WhatsApp buttons are not shown.
export const STORE = { leadUrl: "", phone: "", whatsapp: "", email: "" };

// The mark: an arched door with a keyhole, as one path in a 64 by 80 box. The bar, the footer and the favicon draw it.
export const MARK = { w: 64, h: 80, d: "M32 0C14.3 0 0 14.3 0 32V80H64V32C64 14.3 49.7 0 32 0ZM32 8C45.3 8 56 18.7 56 32V72H8V32C8 18.7 18.7 8 32 8ZM32 30A7 7 0 0 0 28 42.7V56H36V42.7A7 7 0 0 0 32 30Z" };

// The film: one scene at a time, one swipe, scroll or key press to the next. `touch` is the line said on a touch screen
// where it differs. `pins` are where things sit in the pictures, as shares of the picture's width and height: `wide`
// for the landscape set, `tall` for phones.
export const SCENES = [
  {
    id: "door", kicker: "Short-let management",
    title: ["Higher returns.", "Far less hassle."],
    line: "You keep the property. We run it as a short let: the listing, the pricing, the guests, the cleans and a clear report every month.",
    cta: "Get my free income report", next: "See how it works",
  },
  {
    id: "long-let", kicker: "01 · The long let",
    title: ["A long let costs", "more than it looks."],
    line: "Point at the room to see what landlords tell us wears them down.",
    touch: "Tap the gold points to see what landlords tell us wears them down.",
    pins: [
      { name: "Empty weeks", text: "The weeks between tenants, earning nothing.", wide: [0.505, 0.555], tall: [0.81, 0.69] },
      { name: "Late rent", text: "Chasing payments that should already have landed.", wide: [0.61, 0.87], tall: [0.48, 0.72] },
      { name: "Calls at all hours", text: "Boilers, keys and complaints in the middle of the night.", wide: [0.17, 0.64], tall: [0.3, 0.64] },
      { name: "Wear and tear", text: "Damage you only find when the tenancy ends.", wide: [0.45, 0.76], tall: [0.27, 0.74] },
      { name: "New renting rules", text: "More paperwork for landlords, and less control.", wide: [0.83, 0.3], tall: [0.74, 0.46] },
    ],
  },
  {
    id: "staged", kicker: "02 · Staged and listed",
    title: ["Made to", "be booked."],
    line: "Styling, photography and a listing written to sell the stay. Point at the room and click to take the listing photo.",
    touch: "Styling, photography and a listing written to sell the stay. Tap the room to take the listing photo.",
    listing: { name: "Garden square flat", meta: "Sleeps 4 · 2 bedrooms · Self check-in", tags: ["Fast wifi", "Workspace", "Parking nearby"] },
  },
  {
    id: "pricing", kicker: "03 · Priced every night",
    title: ["Priced for", "the night it is."],
    line: "Rates follow the season, the day of the week and what is on locally. Drag through the year.",
    touch: "Rates follow the season, the day of the week and what is on locally. Slide through the year.",
    rateLabel: "a night",
  },
  {
    id: "guests", kicker: "04 · Guests looked after",
    title: ["Every message,", "answered."],
    line: "Check-in help, local tips and the odd question at two in the morning, handled by our team.",
    messages: [
      { from: "guest", time: "18:42", text: "Hi! Just landed, what time can we check in?" },
      { from: "host", time: "18:43", text: "Welcome! Self check-in is from 3pm and your code is on its way now." },
      { from: "guest", time: "19:10", text: "Anywhere good for breakfast nearby?" },
      { from: "host", time: "19:11", text: "The bakery on the corner opens at 7. Try the cardamom buns." },
      { from: "guest", time: "02:07", text: "The bedroom radiator has gone cold." },
      { from: "host", time: "02:09", text: "Thanks for telling us. We've reset it from here; give it ten minutes." },
    ],
  },
  {
    id: "turnover", kicker: "05 · The turnover",
    title: ["Ready for", "the next guest."],
    line: "A clean, fresh linen, a restock and a check of every room between stays. Wipe the room to see it.",
    touch: "A clean, fresh linen, a restock and a check of every room between stays. Wipe side to side to see it.",
    doIt: "Do it for me", done: "Ready for the next guest",
  },
  {
    id: "report", kicker: "06 · Your monthly report",
    title: ["You keep", "the property."],
    line: "One clear statement every month: what was booked, what it cost to run, and what was paid to you.",
  },
  {
    id: "offer", kicker: "Free income report",
    title: ["What could your", "property earn?"],
    line: "Three quick questions and we send a realistic income report for your property within one working day. Free, with no obligation.",
  },
];

// The pricing scene: each month's season (which view is behind the glass) and an example nightly rate.
export const MONTHS = [
  { m: "Jan", season: "winter", rate: 118 }, { m: "Feb", season: "winter", rate: 124 }, { m: "Mar", season: "spring", rate: 132 },
  { m: "Apr", season: "spring", rate: 148 }, { m: "May", season: "spring", rate: 156 }, { m: "Jun", season: "summer", rate: 172 },
  { m: "Jul", season: "summer", rate: 194 }, { m: "Aug", season: "summer", rate: 198 }, { m: "Sep", season: "autumn", rate: 164 },
  { m: "Oct", season: "autumn", rate: 146 }, { m: "Nov", season: "autumn", rate: 128 }, { m: "Dec", season: "winter", rate: 168 },
];

// The example monthly statement. Every line is an example while EXAMPLE is true.
export const STATEMENT = {
  title: "Statement · August",
  lines: [
    { name: "Bookings", value: 4180, kind: "in" },
    { name: "Cleaning and linen", value: -620, kind: "out" },
    { name: "Management fee", value: -752, kind: "out" },
    { name: "Utilities and supplies", value: -298, kind: "out" },
  ],
  total: "Paid to you",
  note: "Example figures for illustration, not a forecast. Returns depend on demand, season and running costs, and are never guaranteed.",
};

// The free income report: the questions, one at a time.
export const QUIZ = {
  steps: [
    { key: "type", ask: "What kind of property is it?", options: ["Flat", "House", "Cottage", "Something else"] },
    { key: "beds", ask: "How many bedrooms?", options: ["Studio", "1", "2", "3", "4 or more"] },
    { key: "where", ask: "Where is it?", input: "Town or postcode" },
  ],
  details: "Where should we send your report?",
  name: "Your name", email: "Your email", phone: "Phone (optional)",
  consent: "Send me occasional updates as well. I can unsubscribe at any time.",
  send: "Send my free report",
  back: "Back",
  done: "Thank you. Your income report is on its way, usually within one working day.",
  notConnected: "This demonstration is not connected, so nothing was sent.",
};

// Below the film.
export const STEPS = [
  { title: "Free income review", text: "A short call about your property, then a realistic projection of what it could earn as a short let.", pic: "handover" },
  { title: "A proposal for you", text: "What we would do, what it costs, and what you could expect, agreed with you before anything starts.", pic: "welcome" },
  { title: "Listed and earning", text: "We stage it, photograph it, list it and take the first bookings. You get your time back.", pic: "bedroom" },
];
export const SERVICES = [
  { title: "Staging and listing", text: "Styling, photography and a listing written to be booked." },
  { title: "Pricing every night", text: "Rates that follow the season, the week and local events." },
  { title: "Guests, day and night", text: "Every enquiry and in-stay question answered by our team." },
  { title: "Cleaning and fresh linen", text: "Hotel-standard cleans and linen between every stay." },
  { title: "Maintenance and checks", text: "Repairs arranged and the property checked after each stay." },
  { title: "Compliance and reports", text: "Help with licensing and safety, and a clear statement every month." },
];
export const FIT = {
  good: ["Landlords who want a hands-off investment", "Owners tired of voids, chasing rent and call-outs", "People who want a long-term, open partnership", "Anyone who values clear monthly reporting"],
  agreed: ["Our management fee", "Running costs and what is included", "How often you get reports, and your access", "Notice periods and contract terms"],
};
export const FAQ = [
  { q: "Do I keep ownership of my property?", a: "Yes. It stays yours, in your name. We manage it as a short let on your behalf and you can see everything we do." },
  { q: "What does it cost?", a: "A management fee agreed with you before we start, plus the running costs of the stays. The proposal sets out both in full." },
  { q: "Is the income guaranteed?", a: "No. Short-let income depends on demand, the season and running costs. Your income report gives a realistic range, not a promise." },
  { q: "What if I want a fixed income instead?", a: "Ask us. Some properties suit other arrangements, and we will tell you plainly what we think fits yours." },
  { q: "How quickly can my property be listed?", a: "Once the proposal is agreed, we stage, photograph and list it. The timing depends on what the property needs." },
];
export const REVIEWS = { title: "What landlords say", empty: "A landlord's own words go here once you have them." };

export const COPY = {
  title: "Spatial Property Management | Short-let management for landlords",
  skip: "Skip the film",
  hint: "Scroll or swipe",
  report: "Free income report",
  nav: [["How it works", "#how"], ["Services", "#services"], ["Questions", "#faq"]],
  howTitle: "How it works", servicesTitle: "What we take care of", fitTitle: "Is it a fit?",
  fitGood: "A good fit for", fitAgreed: "Agreed together before we start",
  faqTitle: "Questions", ctaTitle: ["Find out what your", "property could earn."], ctaButton: "Get my free income report",
  call: "Call us", whatsapp: "WhatsApp us",
  example: "Example",
  smallPrint: "Spatial Property Management is a fictional company, made for this demonstration. Its figures are examples, and the form is not connected.",
};
