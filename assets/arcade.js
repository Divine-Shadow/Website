// The server-rendered links and all booking information work without JavaScript.
const menu = document.querySelector("#menu");
const nav = document.querySelector("#navigation");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
if (menu && nav) {
  menu.addEventListener("click", (event) => {
    const open = !nav.classList.contains("open");
    toggleMenu(open);
    if (open && event.detail === 0) nav.querySelector("a")?.focus();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) toggleMenu(false);
  });
  document.documentElement.classList.add("has-menu");
}
const controls = document.querySelector(".gallery");
if (controls) {
  const photos = document.querySelector("#photos");
  let current = 0;
  controls.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    if (!step) return;
    const template = photos.querySelector("template");
    if (template) {
      const rest = template.content.querySelectorAll("img");
      rest.forEach((img) => {
        img.hidden = true;
        img.sizes = "100vw";
      });
      template.replaceWith(template.content);
    }
    const images = photos.querySelectorAll("img");
    current = (current + Number(step.dataset.step) + images.length) % images.length;
    images.forEach((i, k) => {
      i.hidden = k !== current;
    });
    document.querySelector("#slide").textContent = String(current + 1).padStart(2, "0");
    controls.style.setProperty("--slide", current);
  });
  controls.hidden = false;
}

// Use the existing contact notification's three fields. Without scripting, the
// named fields still post directly and identify the message as a party inquiry.
const partyForm = document.querySelector("#party-inquiry");
partyForm?.addEventListener("formdata", ({ formData }) => {
  const message = [
    formData.get("inquiry"),
    "Players: " + formData.get("players"),
    "Ages: " + formData.get("ages"),
    "Adults attending: " + formData.get("adults"),
    "Children watching only: " + formData.get("nonplaying_children"),
    "Dates, times and questions: " + formData.get("user message"),
  ];
  formData.set("user message", message.join("\r\n"));
  for (const field of ["inquiry", "players", "ages", "adults", "nonplaying_children"])
    formData.delete(field);
});

// Only registered labels leave the site. Keep raw URLs, click IDs and free text out
// of Gift Up. One immutable label per creative, shared with the order workbook.
const voucherCampaigns = [
  // referrer, utm_source, utm_medium, utm_campaign, utm_content
  ["h26_google_date_a", "google", "cpc", "holiday26", "date_a"],
  ["h26_google_date_b", "google", "cpc", "holiday26", "date_b"],
  ["h26_google_gift_a", "google", "cpc", "holiday26", "gift_a"],
  ["h26_google_vr_a", "google", "cpc", "holiday26", "vr_a"],
  ["h26_google_vr_b", "google", "cpc", "holiday26", "vr_b"],
  ["h26_meta_pair_a", "meta", "paid_social", "holiday26", "pair_a"],
  ["h26_meta_group_a", "meta", "paid_social", "holiday26", "group_a"],
  ["h26_bucket_list", "cleveland_bucket_list", "sponsored", "holiday26", "roundup"],
  ["h26_reddit_sunday", "reddit", "organic_social", "holiday26", "sunday"],
  ["desk", "perplexity", "qr", "holiday26", "desk"],
  ["perplexity", "perplexity", "referral", "holiday26", "partner"],
  ["gbp", "google", "organic", "local", "profile"],
  ["organic_google", "google", "organic", "local", "search"],
];
const trackingAllowed = navigator.globalPrivacyControl !== true && navigator.doNotTrack !== "1";
const voucherKey = "bc.voucher.v1";
const visitTimeout = 30 * 60 * 1000;
const genericSources = [
  "direct", "organic_bing", "organic_duckduckgo", "organic_yahoo", "organic_other",
  "paid_unknown", "tagged_unknown", "social_unknown", "referral",
];
function knownSource(label) {
  return genericSources.includes(label) || voucherCampaigns.some(([id]) => id === label);
}
function landingSource() {
  const params = new URLSearchParams(location.search);
  const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  const match = voucherCampaigns.find((campaign) =>
    keys.every((key, i) => params.getAll(key).length === 1 && params.get(key) === campaign[i + 1])
  );
  const adClick = ["gclid", "gbraid", "wbraid", "msclkid", "dclid"].some((key) => params.has(key));
  if (match && (!adClick || ["cpc", "paid_social", "sponsored"].includes(match[2]))) return match[0];
  if (adClick || params.getAll("utm_medium").some((v) =>
    /^(cpc|ppc|cpm|display|sponsored|paid([_ -]?(social|search))?)$/i.test(v))) return "paid_unknown";
  if ([...params.keys()].some((key) => /^utm_/i.test(key))) return "tagged_unknown";
  if (params.has("fbclid")) return "social_unknown"; // Also attached to unpaid social posts.
  if (!document.referrer) return null;
  let previous;
  try {
    previous = new URL(document.referrer);
  } catch {
    return "referral";
  }
  if (previous.origin === location.origin) {
    // Carry the label directly on internal links only when storage is unavailable.
    const fallback = params.get("bc_src");
    return knownSource(fallback) ? fallback : null;
  }
  const host = previous.hostname;
  const from = (domain) => host === domain || host.endsWith("." + domain);
  const searchHost = host.replace(/^www\./, "");
  if (["google.com", "google.ca", "google.co.uk"].includes(searchHost)) return "organic_google";
  if (searchHost === "bing.com") return "organic_bing";
  if (from("duckduckgo.com")) return "organic_duckduckgo";
  if (from("search.yahoo.com")) return "organic_yahoo";
  if (from("ecosia.org") || from("search.brave.com")) return "organic_other";
  if (["facebook.com", "instagram.com", "reddit.com", "tiktok.com", "t.co", "x.com"].some(from))
    return "social_unknown";
  return "referral";
}

function tagVoucherLinks(restored = false) {
  const now = Date.now();
  const incoming = restored ? null : landingSource();
  let label = incoming || "direct";
  try {
    const saved = JSON.parse(sessionStorage.getItem(voucherKey) || "null");
    if (!incoming && saved && knownSource(saved.label) && now >= saved.time && now - saved.time < visitTimeout)
      label = saved.label;
    sessionStorage.setItem(voucherKey, JSON.stringify({ label, time: now }));
  } catch {
    // Still support a multi-page visit when the browser disallows storage.
    for (const link of document.querySelectorAll('a[href^="/"]')) {
      const url = new URL(link.href);
      if (url.origin !== location.origin) continue;
      url.searchParams.set("bc_src", label);
      link.href = url.href;
    }
  }
  for (const link of document.querySelectorAll('a[data-event="voucher_checkout"]')) {
    const url = new URL(link.href);
    if (url.origin !== "https://checkout.yourgift.cards" || !url.searchParams.has("productId")) continue;
    url.searchParams.set("referrer", label);
    link.href = url.href;
  }
  return label;
}
let voucherSource;
if (trackingAllowed) {
  voucherSource = tagVoucherLinks();
  // Back/forward cache can otherwise restore an older ad after another visit.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) voucherSource = tagVoucherLinks(true);
  });
}

// Only live pages send analytics. Confirmation of an actual sale belongs to Gift Up.
if (location.hostname === "billscrib.com" && trackingAllowed) {
  const id = "G-DWH073W89L";
  const queue = (window.dataLayer = window.dataLayer || []);
  function gtag() {
    queue.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", id, { page_location: location.origin + location.pathname });
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.append(tag);
  partyForm?.addEventListener("submit", () => {
    gtag("event", "birthday_inquiry_submit", { source_page: location.pathname });
  });
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[data-event],a[href^="https://customer.springboardvr.com/reserve/"]');
    if (!link) return;
    gtag("event", link.dataset.event || "book_session", {
      source_page: location.pathname,
      ...(link.dataset.event === "voucher_checkout" ? { gift_referrer: voucherSource } : {}),
      ...(link.dataset.players ? { group_size: Number(link.dataset.players) } : {}),
    });
  });
}
