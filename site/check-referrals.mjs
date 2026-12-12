// Offline browser-contract tests for both products. No network or third-party dependencies.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const js = readFileSync(new URL("../assets/arcade.js", import.meta.url), "utf8");
const origin = "https://billscrib.com";
const base = "https://checkout.yourgift.cards/company?productId=";
function visit(path = "/gift-cards", referrer = "", saved = {}, preferences = {}, blocked = false) {
  const links = [2, 4].map(n => ({ href: base + n, dataset: { event: "voucher_checkout", players: n } }));
  const landing = { href: origin + "/gift-cards" };
  const events = {};
  const window = { addEventListener: (name, cb) => { events[name] = cb; } };
  const page = {
    URL, URLSearchParams, location: new URL(path, origin), navigator: preferences, window,
    document: {
      referrer, querySelector: () => null,
      querySelectorAll: selector => selector.includes("voucher_checkout") ? links : [landing],
      createElement: () => ({}), head: { append() {} }, addEventListener: window.addEventListener,
    },
    sessionStorage: {
      getItem(k) { if (blocked) throw Error("denied"); return saved[k]; },
      setItem(k, value) { saved[k] = value; },
    },
  };
  const campaigns = runInNewContext(js + "\nvoucherCampaigns", page);
  function check(label) {
    for (const [index, link] of links.entries()) {
      assert.equal(link.href, base + [2, 4][index] + (label ? "&referrer=" + label : ""), path);
      if (label) {
        events.click({ target: { closest: () => link } });
        const event = window.dataLayer.at(-1);
        assert.equal(event[1], "voucher_checkout");
        assert.equal(event[2].gift_referrer, label);
        assert.equal(event[2].group_size, link.dataset.players);
      }
    }
  }
  return { check, saved, events, landing, window, campaigns };
}
const campaigns = visit().campaigns;
assert.equal(new Set(campaigns.map(row => row[0])).size, campaigns.length);
for (const [id, source, medium, campaign, content] of campaigns) {
  const query = new URLSearchParams({ utm_source: source, utm_medium: medium,
    utm_campaign: campaign, utm_content: content, utm_term: "private_text", email: "private_text" });
  if (medium === "cpc") query.set("gclid", "private_text");
  const first = visit("/?" + query, "https://www.google.com/");
  first.check(id);
  const next = visit("/gift-cards", origin + "/", first.saved);
  next.check(id);
  assert(!JSON.stringify([first.saved, first.window.dataLayer, next.window.dataLayer]).includes("private_text"));
}
for (const [url, expected] of [
  ["", "direct"], ["https://www.google.com/search?q=private_text", "organic_google"],
  ["https://mail.google.com/", "referral"], ["https://www.bing.com/", "organic_bing"],
  ["https://duckduckgo.com/", "organic_duckduckgo"], ["https://search.yahoo.com/", "organic_yahoo"],
  ["https://www.google.com.evil.example/", "referral"], ["https://l.facebook.com/", "social_unknown"],
  ["https://search.brave.com/", "organic_other"], ["https://example.org/", "referral"],
]) visit("/gift-cards", url).check(expected);
const ad = "?utm_source=google&utm_medium=cpc&utm_campaign=holiday26&utm_content=date_a";
const first = visit("/" + ad);
const second = visit("/gift-cards" + ad.replace("date_a", "date_b"), "", first.saved);
second.check("h26_google_date_b");
first.events.pageshow({ persisted: true });
first.check("h26_google_date_b");
visit("/gift-cards", "https://www.google.com/", first.saved).check("organic_google");
visit("/gift-cards" + ad + "&utm_content=rogue").check("paid_unknown");
visit("/gift-cards?utm_medium=cpc&utm_content=unregistered").check("paid_unknown");
visit("/gift-cards?utm_source=unknown").check("tagged_unknown");
visit("/gift-cards?fbclid=123").check("social_unknown");
visit("/gift-cards?referrer=rogue&bc_src=desk").check("direct");
visit("/gift-cards?gclid=123", "https://www.google.com/").check("paid_unknown");
const stale = {"bc.voucher.v1": JSON.stringify({ label: "desk", time: Date.now() - 1800001 })};
visit("/gift-cards", "", stale).check("direct");
const blocked = visit("/" + ad, "", {}, {}, true);
visit(blocked.landing.href, origin + "/", {}, {}, true).check("h26_google_date_a");
for (const pref of [{ globalPrivacyControl: true }, { doNotTrack: "1" }]) {
  const optedOut = visit("/gift-cards" + ad, "", {}, pref);
  optedOut.check(null);
  assert.deepEqual(optedOut.saved, {});
  assert.equal(optedOut.window.dataLayer, undefined);
}
console.log("Verified " + campaigns.length + " campaign links, two products, session changes, privacy and fallback paths.");
