// Run from any directory with Node 20+. Commit the rendered HTML with its source.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
const origin = "https://billscrib.com";
const booking =
  "https://customer.springboardvr.com/reserve/9919c5a0-bb51-11eb-bd36-61e11d1a18cf?backToArcade=billscrib.com";
const email = "info@billscrib.com";
const phone = '<a href="tel:+12162738000,5">216-273-8000 ext. 5</a>';
const mail = `<a href="mailto:${email}">${email}</a>`;
const maps =
  "https://www.google.com/maps/search/?api=1&amp;query=Perplexity+Games+2515+Jay+Ave+%23B3+Cleveland+OH+44113";
const address = "2515 Jay Avenue, #B3, Cleveland, OH 44113";
const partner = '<a href="https://www.perplexitygames.com/">Perplexity Games</a>';
const checkout = JSON.parse(readFileSync(join(root, "site/checkout.json"), "utf8"));
const active = checkout.verified === true;
const offers = [
  {
    title: "VR for Two",
    n: 2,
    price: 60,
    link: checkout.two,
    copy: "A date night in Ohio City or a friendly rivalry. Pick a co-op game or go head-to-head.",
  },
  {
    title: "VR for Four",
    n: 4,
    price: 100,
    link: checkout.four,
    copy: "Bring the whole crew for a birthday or family game night. All four stations are yours for the hour.",
  },
];
const uuid = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;
if (active) {
  if (!uuid.test(checkout.company)) throw Error("The verified Gift Up company ID is required");
  const products = new Set();
  for (const { link } of offers) {
    const url = new URL(link);
    const [prod, ...others] = url.searchParams.getAll("productid");
    if (
      link !== url.href ||
      url.origin !== "https://giftup.app" ||
      url.username ||
      url.password ||
      url.hash ||
      url.pathname.toLowerCase() !== "/place-order/" + checkout.company.toLowerCase() ||
      !uuid.test(prod) ||
      others.length ||
      [...url.searchParams.keys()].some((k) => k !== "productid")
    )
      throw Error("A verified, product-specific Gift Up hosted checkout URL is required");
    products.add(prod.toLowerCase());
  }
  if (products.size !== 2) throw Error("Each package needs a distinct product");
}
const paths = {
  arrow: "M5 12h14m-6-6 6 6-6 6",
  out: "M5 19 19 5M6 5h13v13",
  left: "M19 12H5m6 6-6-6 6-6",
  gift: "M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C3 9 4 3 7.5 3 11 3 12 9 12 9Zm0 0c9 0 8-6 4.5-6C13 3 12 9 12 9Z",
  pin: "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  time: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2",
  goggles: "M5 5h14q2 0 2.5 3l.5 8q0 3-3 3h-2q-2 0-3-2.5-2-4-4 0Q9 19 7 19H5q-3 0-3-3l.5-8Q3 5 5 5ZM6 10h3m6 0h3",
  group:
    "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M16 4a3.5 3.5 0 0 1 0 7m2 3a5 5 0 0 1 4 5v2",
  ticket: "M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4V5Zm13 0v2m0 4v2m0 4v2",
  menu: "M2 6h20M2 12h20M2 18h20",
};
const icon = (k) =>
  `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
const logo = `<a href="/" class="brand" aria-label="Bill’s Crib VR arcade home"><img src="/assets/mark.svg" alt="" width="49" height="47"><span>Bill’s Crib<small>Experience VR</small></span></a>`;
const book = (label = "Book a session") =>
  `<a class="btn main" data-event="book_session" href="${booking}">${label} ${icon("out")}</a>`;
const gifts = `<a class="btn outline" data-event="view_vouchers" href="/gift-cards">${icon("gift")} ${
  active ? "Buy a gift card" : "Gift cards"
}</a>`;
const more = (url, label) => `<a class="more" href="${url}">${label} ${icon("arrow")}</a>`;
const links = [
  ["/our-games", "Games"],
  ["/gift-cards", "Gift Cards"],
  ["/about", "About"],
  ["/faq", "FAQ"],
  ["/contact", "Visit Us"],
];
const nav = (path) =>
  links
    .map(([href, text]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ""}>${text}</a>`)
    .join("\n");
const label = (t) => `<p class="kicker">${t}</p>`;
const footer = `<footer><div class="wrap"><div class="foot-main"><div>${logo}<p>Inside ${partner}<br>Ohio City, Cleveland</p></div><div><h2>Explore</h2>${nav(
  ""
)}</div><div><h2>Contact</h2>${phone}${mail}<a href="${maps}">2515 Jay Avenue, #B3<br>Cleveland, OH 44113</a></div><div><h2>Book a session</h2><p>Saturdays, 1–9 PM<br>Ask us about other dates.</p>${book(
  "See times"
)}</div></div>
<div class="copyright"><span>© Bill’s Crib VR Arcade</span><a href="#top">Back to top ↑</a></div></div></footer>`;
const standard = [
  ["30 minutes", 20],
  ["60 minutes", 35],
];
const business = {
  "@context": "https://schema.org",
  "@type": "EntertainmentBusiness",
  "@id": origin + "/#venue",
  name: "Bill’s Crib VR Arcade",
  url: origin + "/",
  image: origin + "/assets/bills-crib-cleveland.jpg",
  logo: origin + "/img/logo-update.png",
  telephone: "+1-216-273-8000 ext. 5",
  email,
  hasMap: maps.replaceAll("&amp;", "&"),
  address: {
    "@type": "PostalAddress",
    streetAddress: "2515 Jay Avenue #B3",
    addressLocality: "Cleveland",
    addressRegion: "OH",
    postalCode: "44113",
    addressCountry: "US",
  },
  priceRange: "$20–$35 per player before tax",
  makesOffer: standard.map(([duration, price]) => ({
    "@type": "Offer",
    priceCurrency: "USD",
    price,
    url: booking,
    itemOffered: { "@type": "Service", name: `${duration} of virtual reality for one player` },
  })),
};
const giftSchema = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: "One-hour VR gift cards",
  itemListElement: offers.map((o) => ({
    "@type": "Offer",
    url: origin + "/gift-cards#vr-" + o.n,
    price: o.price,
    priceCurrency: "USD",
    seller: { "@id": business["@id"] },
    itemOffered: {
      "@type": "Service",
      name: o.title,
      description: `One 60-minute group session for ${o.n} players at Bill’s Crib in Cleveland.`,
    },
  })),
};
const urls = [];
function page(path, title, description, body) {
  urls.push(origin + path);
  const share = path === "/gift-cards" ? "/assets/vr-for-4.webp" : "/assets/bills-crib-cleveland.jpg";
  const schema =
    path === "/gift-cards" && active ? giftSchema : path === "/" || path === "/contact" ? business : null;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${origin + path}">
<meta name="theme-color" content="#0b0b13">
<meta property="og:type" content="website">
<meta property="og:url" content="${origin + path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${origin + share}">
<meta property="og:site_name" content="Bill’s Crib">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/arcade.css">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ""}
<script defer src="/assets/arcade.js"></script>
</head>
<body id="top">
<a href="#main" class="skip">Skip to content</a>
<header class="site-head"><div class="wrap head-in">${logo}
<nav id="navigation" aria-label="Main">${nav(path)}</nav>
<div class="head-actions">${book(
    "Book now"
  )}<button id="menu" type="button" aria-controls="navigation" aria-expanded="false" aria-label="Menu">${icon(
    "menu"
  )}</button></div>
</div></header>
<main id="main">${body}</main>
${footer}
</body>
</html>`;
  writeFileSync(join(root, path === "/" ? "index.html" : path.slice(1) + ".html"), html + "\n");
}
const games = [
  [
    "Blaston",
    "Head-to-head",
    "2 players",
    "Duck, sidestep and dodge slow-motion volleys. The last player standing wins the duel.",
    "blaston-600",
  ],
  [
    "Elven Assassin Arcade",
    "Co-op",
    "1–4 players",
    "Take a spot on the castle walls and work together to keep waves of orcs out of town.",
    "elven-616",
  ],
  [
    "Arizona Sunshine",
    "Co-op · Arcade Edition",
    "1–4 players",
    "Explore the Southwest in a two-player campaign or take on Horde mode with up to four. Expect zombie horror.",
    "arizona-700",
  ],
  [
    "Cook-Out: A Sandwich Tale",
    "Co-op",
    "1–4 players",
    "Pass ingredients down the line and stack sandwiches for hungry fairy-tale guests. The orders come fast.",
    "sandwich",
  ],
  [
    "Ragnarock",
    "Rhythm race",
    "1–4 players",
    "Drum to rock and metal as you race Viking ships. Keep the beat to pull ahead of your friends.",
    "drums",
  ],
  [
    "Loco Dojo",
    "Party games",
    "2–4 players",
    "Spin the wheel for a tournament of 16 quick, silly challenges. A good pick for a group that likes to switch things up.",
    "wheel",
  ],
];
const gameCards = (list) =>
  `<div class="game-grid">${list
    .map(
      ([title, mode, players, desc, img]) => `<article class="game">
<img loading="lazy" src="/assets/${img}.${img.includes("-") ? "webp" : "svg"}" width="600" height="342" alt="">
<div class="mode"><span>${mode}</span><span>${players}</span></div>
<h3>${title}</h3><p>${desc}</p></article>`
    )
    .join("\n")}</div>`;
const photos = {
  arcade: ["A player wearing a headset inside the Cleveland VR arcade", 960, 2200],
  room: ["A player using handheld controllers under the lights at Bill’s Crib", 900, 1600],
  player: ["VR headset and tracking equipment at Bill’s Crib", 900, 1600],
  entrance: ["The blue Perplexity Games awning and VR Arcade sign at 2515 Jay Avenue", 720, 1280],
};
function photo(key, hero = false) {
  const [alt, s, l] = photos[key];
  return `<img width="${l}" height="${Math.round(
    l * (key === "entrance" ? 3 / 4 : 9 / 16)
  )}" src="/assets/${key}-${l}.webp" srcset="/assets/${key}-${s}.webp ${s}w, ${
    key === "arcade" ? "/assets/arcade-1600.webp 1600w, " : ""
  }/assets/${key}-${l}.webp ${l}w" sizes="${hero ? "100vw" : "(max-width: 800px) 100vw, 48vw"}" alt="${alt}" ${
    hero ? 'fetchpriority="high"' : 'loading="lazy"'
  }>`;
}
const hero = `<section class="hero" aria-label="Inside Bill’s Crib">
<div id="photos">${photo("arcade", true)}<template>${photo("room")}${photo("player")}</template></div>
<div class="wrap stage">
<div class="stage-copy"><p class="place">${icon("pin")} Ohio City <i></i> Cleveland, OH</p>
<h1>Cleveland<br><em>VR Arcade</em></h1>
<p class="intro">Step into another world with up to three friends. Four VR stations inside Perplexity Games.</p>
<div class="actions">${book()}${gifts}</div></div>
<div class="gallery" hidden><span id="slide" aria-live="polite">01</span><span class="gauge"></span>03
<button type="button" aria-label="Previous photo" data-step="-1">${icon("left")}</button>
<button type="button" aria-label="Next photo" data-step="1">${icon("arrow")}</button></div></div></section>`;
const facts = `<section aria-label="Session prices and availability" class="facts"><div class="wrap">${[
  ["time", "30 minutes", "$20 + tax", "per player"],
  ["ticket", "60 minutes", "$35 + tax", "per player"],
  ["goggles", "Play together", "4 VR stations", "one per player"],
  ["pin", "Online bookings", "Saturday", "1–9 PM"],
]
  .map(
    ([i, l, b, s]) =>
      `<div class="fact">${icon(i)}<div><span>${l}</span><strong>${b}</strong><small>${s}</small></div></div>`
  )
  .join("")}</div></section>`;
const giftArt = (n) =>
  `<img width="1060" height="707" src="/assets/vr-for-${n}.webp" alt="Bill’s Crib one-hour VR gift voucher for ${n} players" loading="lazy">`;
const featureGifts = `<section class="paper"><div class="wrap section split gift-band"><div>${label(
  "Cleveland experience gifts"
)}<h2>Give them an<br>hour in VR.</h2><p>Two players for <b>$60</b> or four for <b>$100</b>, tax included. Give a date night, a birthday surprise or a family afternoon in Ohio City.</p>
<a class="btn dark" href="/gift-cards" data-event="view_vouchers">${icon("gift")} ${
  active ? "Buy a gift card" : "Explore gift cards"
} ${icon("arrow")}</a></div>
<a href="/gift-cards" data-event="view_vouchers" class="fan" aria-label="Explore VR gift vouchers for two or four">${giftArt(
  4
)}${giftArt(2)}</a></div></section>`;
const visit = `<section class="visit"><div class="wrap split section">${photo("entrance")}<div>${label(
  "Ohio City • Cleveland"
)}<h2>Find us at<br>Perplexity Games.</h2><p>Look for the blue awning and check in at the shared entrance. ${address}.</p><p>Book Saturdays from 1 to 9 PM. For other dates and group visits, call ${phone} or email ${mail}.</p><div class="actions"><a href="${maps}" class="btn main">${icon(
  "pin"
)} Get directions</a>${more("/contact", "Contact us")}</div></div></div></section>`;
page(
  "/",
  "Cleveland VR Arcade in Ohio City | Bill’s Crib",
  "Play virtual reality games with friends at Bill’s Crib inside Perplexity Games in Cleveland. Four stations, 30 or 60 minutes of play, and VR gifts for two or four.",
  hero +
    facts +
    `<section class="section wrap"><div class="heading-row"><div>${label(
      "Multiplayer picks"
    )}<h2>Pick your game.</h2></div>${more("/our-games", "Explore games")}</div>${gameCards(
      games.slice(0, 3)
    )}</section>` +
    featureGifts +
    visit
);

function pageTitle(k, h, t) {
  return `<div class="wrap page-title">${label(k)}<h1>${h}</h1><p>${t}</p></div>`;
}
const reserve = `Call ${phone} or email ${mail} with your code and a few dates. We’ll confirm your time and put aside a station for each player.`;
const answers = [
  [
    "How much does it cost to play?",
    `Each player gets their own station. It’s $20 for 30 minutes or $35 for 60 minutes, plus tax. You’ll see the total before you pay. ${more(
      booking,
      "Check available times"
    )}`,
  ],
  [
    "How many people can play together?",
    `We have four stations, so up to four people can play at once. Some games are duels and others support a full team. For a larger group, ${more(
      "/contact",
      "get in touch"
    )}.`,
  ],
  [
    "Do I need to book in advance?",
    `Online reservations are available Saturdays from 1 to 9 PM, subject to availability. For other dates, parties or a same-day visit, call ${phone} before you come in.`,
  ],
  [
    "Can I use a VR gift voucher to book?",
    `Yes. ${reserve} Skip the regular paid checkout so you aren’t charged twice. Bring your voucher on your phone or on paper. ${more(
      "/gift-cards",
      "Gift card details"
    )}`,
  ],
  [
    "Is this a good experience gift for kids?",
    `We recommend ages 8 and up. Headset fit and game age ratings vary. Tell us your group’s ages and interests so we can help pick a game. ${more(
      "/our-games",
      "Browse multiplayer games"
    )}`,
  ],
  [
    "What if I’ve never played VR?",
    `We’ll fit your headset, walk you through the controllers and help you start a game. Wear shoes you can move in and bring your glasses if you normally need them. You can ask for a break or switch games.`,
  ],
  [
    "What if I need to cancel?",
    `For a regular paid reservation, cancel at least 24 hours in advance for a full refund to the original card. For a voucher reservation, give us at least 24 hours’ notice to keep the voucher for another day. Contact us directly for help with late changes.`,
  ],
  [
    "Is this the same as booking an escape room?",
    `We share an entrance with ${partner} in Ohio City. Our VR sessions and gift vouchers are for Bill’s Crib. Escape room reservations and vouchers are handled separately.`,
  ],
];
const details = (items) =>
  items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("\n");
const bands = `<section class="cta"><div class="wrap"><h2>Ready to play?</h2><div class="actions">${book()}${gifts}</div></div></section>`;
function card(o) {
  const url = active
    ? o.link
    : `mailto:${email}?subject=${encodeURIComponent("Bill’s Crib gift inquiry — " + o.title)}`;
  return `<article class="product" id="vr-${o.n}">${giftArt(o.n)}
  <div class="product-body"><div class="heading-row"><h2>${o.title}</h2><strong>$${o.price}</strong></div>
  <p class="terms">${o.n} players · 60 minutes · Tax included</p>
  <p>${o.copy}</p><a class="btn main" data-event="${
    active ? "voucher_checkout" : "voucher_inquiry"
  }" data-players="${o.n}" href="${url}">${active ? "Buy" : "Ask about"} ${o.title} ${icon(
    "out"
  )}</a></div></article>`;
}
page(
  "/gift-cards",
  "Cleveland VR Gift Cards for Two or Four | Bill’s Crib",
  "Give a Cleveland experience gift. One hour of virtual reality in Ohio City for two ($60) or four ($100), tax included. No expiration.",
  pageTitle(
    "Bill’s Crib • Ohio City",
    "VR gift cards<span>.</span>",
    "Give them an hour together in Cleveland. Each player gets their own headset and station, with nothing extra to pay at check-in."
  ) +
    `<div class="wrap choices">${
      active
        ? ""
        : `<p class="notice">Online gift checkout is coming soon. For voucher inquiries, call ${phone} or email ${mail}.</p>`
    }
  <div class="products">${offers.map(card).join("")}</div></div>
  <section class="paper"><div class="wrap section">${label(
    "Gift guide"
  )}<h2>From gift to game.</h2><div class="steps">
  <div><b>01</b><h3>Send or print</h3><p>${
    active
      ? "Add a personal message at checkout. Send the voucher by email or download a PDF to print."
      : "At launch you’ll be able to add a personal message, send the gift by email or download a printable PDF."
  }</p></div>
  <div><b>02</b><h3>Reserve with us</h3><p>${reserve} The regular Book Now button takes payment, so skip it for vouchers.</p></div>
  <div><b>03</b><h3>Bring your code</h3><p>Show your phone or printed voucher at the Perplexity Games entrance. We’ll check the code and get your group playing.</p></div>
  </div></div></section>
  <section class="wrap section answers">${label("Before you buy")}<h2>Gift card questions</h2>
  ${details([
    [
      "When can we play?",
      "Reservations are subject to availability. Saturdays are our regular booking day, from 1 to 9 PM. Ask us about other dates. Buying the voucher doesn’t reserve a time.",
    ],
    [
      "Can I buy a voucher for myself?",
      "Yes. Keep it for your group or send it to someone else. A voucher covers one visit, even if fewer people attend. It can’t be split into separate visits or combined with other vouchers or offers.",
    ],
    [
      "Do these gift cards expire?",
      "No. A voucher covers the full session shown on it, even if regular prices change. There’s no remaining dollar balance to manage.",
    ],
    [
      "Can I reschedule?",
      "Call or email us at least 24 hours before your reservation to keep your voucher for another date. For later changes, please contact us directly.",
    ],
    [
      "I already have a Square eGift card. Can I still use it?",
      `Yes. Your Square card keeps its existing dollar balance. ${more(
        "https://squareup.com/gift/MLACBFS8V5MR0/check-balance",
        "Check your balance"
      )} or call us before booking.`,
    ],
    [
      "What if I lose the email?",
      `Contact ${mail} with the purchaser’s name and order information. We can check the purchase and help recover an unused voucher. Never email payment card details.`,
    ],
  ])}</section>`
);
page(
  "/our-games",
  "Multiplayer VR Games in Cleveland | Bill’s Crib",
  "Choose from co-op games, rhythm races, party games and one-on-one VR duels. See six games from our SpringboardVR library in Ohio City.",
  pageTitle(
    "From our SpringboardVR library",
    "Multiplayer <em>games.</em>",
    "Team up, face off or take turns choosing the next game. Start with these six picks. Ask us about availability and age ratings if you have a particular title in mind."
  ) +
    `<section class="wrap collection" aria-label="Six multiplayer games">${gameCards(games)}</section>` +
    bands
);
page(
  "/about",
  "About Bill’s Crib VR Arcade at Perplexity Games | Cleveland",
  "Meet the independent VR arcade inside Perplexity Games in Ohio City. Find out how your first visit works and how to play together.",
  `<section class="wrap split section story"><div>${label(
    "About Bill’s Crib"
  )}<h1>Our corner<br>of <em>Ohio City.</em></h1>
  <p>Bill, a Cleveland software engineer and lifelong gamer, wanted friends to be able to play VR in the same room. That’s the idea behind our four stations inside ${partner}.</p>
  <p>We share a front door with the escape rooms. Walk in under the blue awning, ask for Bill’s Crib and we’ll get you fitted with a headset and controllers.</p>
  ${more("/contact", "Plan your visit")}</div>${photo("room")}</section>
  <section class="paper"><div class="wrap split section">${photo("player")}<div>${label(
    "Your first session"
  )}<h2>Everyone gets<br>a headset.</h2>
  <p>Try a few games over half an hour or spend a full hour playing together. You can ask for a tutorial, swap games or take a break as you go.</p>
  <p>We recommend ages 8 and up. Ask us about a game that fits the youngest player in your group.</p>${more(
    "/our-games",
    "Meet the games"
  )}</div></div></section>` + bands
);
page(
  "/faq",
  "VR Arcade Prices, Ages, Booking and Gift FAQs | Bill’s Crib",
  "Plan your first visit to Bill’s Crib in Cleveland. Find session prices, group sizes, recommended ages, cancellation terms and how to use a gift voucher.",
  pageTitle(
    "Planning a visit",
    "Quick <em>answers.</em>",
    `Still have a question? Call ${phone} or email ${mail}.`
  ) +
    `<section aria-label="Frequently asked questions" class="wrap answers collection">${details(
      answers
    )}</section>` +
    bands
);
page(
  "/contact",
  "Visit Bill’s Crib VR Arcade | Ohio City, Cleveland, OH",
  "Find our entrance at 2515 Jay Avenue #B3, Cleveland, inside Perplexity Games. Get directions, ask about group visits or make a voucher reservation.",
  `<section class="wrap section split story"><div>${label(
    "Ohio City • Cleveland"
  )}<h1>Visit <em>Bill’s Crib.</em></h1>
  <p>${address}<br>Use the blue awning entrance at ${partner}.</p>
  <p>Online sessions run Saturdays, 1–9 PM. Call for other times, group visits or voucher reservations.</p>
  <p>${phone}<br>${mail}</p>
  <div class="actions"><a href="${maps}" class="btn main">${icon("pin")} Get directions</a>${more(
    "#cForm",
    "Send a message"
  )}</div></div>${photo("entrance")}</section>
  <section class="paper" id="cForm"><div class="wrap section split"><div>${label(
    "Questions & group visits"
  )}<h2>Get in touch.</h2>
  <p>Tell us how many people are coming and when you’d like to play. A message is an inquiry. Wait for a confirmation before you visit.</p>
  <p>For voucher bookings, call or email us directly. Keep voucher codes and payment details out of this form.</p></div>
  <form method="post" action="https://getform.io/f/10d782bb-cbb8-40a4-9284-d7d493c05f28">
  <label>Your name<input name="name" autocomplete="name" required maxlength="100"></label>
  <label>Email address<input type="email" name="email" autocomplete="email" required maxlength="254"></label>
  <label>Message<textarea rows="4" name="user message" required maxlength="2000"></textarea></label>
  <button class="btn dark" type="submit">Send message ${icon("arrow")}</button></form></div></section>`
);
writeFileSync(
  join(root, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join("\n")}
</urlset>\n`
);
writeFileSync(join(root, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
