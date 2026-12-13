// Exercise the production build in an isolated copy. No gift orders are created.
import "./check-referrals.mjs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
const source = fileURLToPath(new URL("../", import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), "bills-crib-check-"));
const read = (file) => readFileSync(join(tmp, file), "utf8");
const run = (settings) => {
  writeFileSync(join(tmp, "site/checkout.json"), JSON.stringify(settings));
  execFileSync(process.execPath, [join(tmp, "site/build.mjs")], { stdio: "pipe" });
  return read("gift-cards.html");
};
mkdirSync(join(tmp, "site"));
copyFileSync(join(source, "site/build.mjs"), join(tmp, "site/build.mjs"));
run(JSON.parse(readFileSync(join(source, "site/checkout.json"), "utf8")));
for (const f of [
  "index.html",
  "our-games.html",
  "about.html",
  "faq.html",
  "contact.html",
  "gift-cards.html",
  "birthday-parties.html",
  "robots.txt",
  "sitemap.xml",
]) {
  assert.equal(read(f), readFileSync(join(source, f), "utf8"), "Regenerate " + f + " with node site/build.mjs");
  if (!f.endsWith(".html")) continue;
  const html = read(f);
  assert.equal(html.match(/<h1>/g)?.length, 1);
  assert.match(html, /rel="canonical"/);
  assert.match(html, /href="\/gift-cards"/);
  assert.match(html, /href="\/birthday-parties"/);
  assert.match(html, /href="https:\/\/customer\.springboardvr\.com\/reserve\//);
  assert.doesNotMatch(html, /javascript:|(?:8|eight) (?:people|players) (?:at once|at a time|simultaneously)|\$30\b|insert testimonial/i);
  for (const match of html.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g))
    JSON.parse(match[1]);
}
const party = read("birthday-parties.html");
assert.match(read("sitemap.xml"), /<loc>https:\/\/billscrib\.com\/birthday-parties<\/loc>/);
assert.match(party, /"price":175/);
assert.match(party, /\$50 deposit/);
assert.match(party, /\$125 is due on arrival/);
assert.match(party, /90 minutes/);
assert.match(party, /8 players<\/b> and take turns, four at a time/);
assert.match(party, /48 hours/);
assert.match(party, /24 hours/);
assert.match(party, /name="players" min="1" max="8" required/);
assert.match(party, /name="adults" min="1" required/);
assert.equal(party.match(/<form [^>]*action="([^"]+)"/)[1], read("contact.html").match(/<form [^>]*action="([^"]+)"/)[1]);
assert.doesNotMatch(party.split("<footer>")[0], /springboardvr\.com|yourgift\.cards|squareup\.com/);
assert.match(party, /href="\/gift-cards#vr-4"/);
assert.match(read("faq.html"), /48 hours/);
const id = (n) => String(n).repeat(8) + "-1111-4321-8111-111111111111";
const base = "https://checkout.yourgift.cards/" + id(1) + "?productId=";
const fixture = { verified: true, company: id(1), two: base + id(2), four: base + id(4) };
const inquiry = run({ ...fixture, verified: false });
assert.doesNotMatch(inquiry, /yourgift\.cards|giftup\.app|voucher_checkout/);
assert.equal(inquiry.match(/voucher_inquiry/g)?.length, 2);
for (const bad of [
  { two: fixture.four },
  { two: fixture.two.replace("productId", "productid") },
  { two: fixture.two.replace("checkout.yourgift.cards", "example.org") },
  { two: fixture.two + "&productId=" + id(9) },
  { two: fixture.two + "#fragment" },
  { two: "" },
  { four: "https://example.org" },
  { company: id(2) },
  { two: fixture.two + "&name=private" },
  { two: fixture.two + '"' },
  { four: base + "bad" },
]) {
  assert.throws(() => run({ ...fixture, ...bad }));
}
const live = run(fixture);
assert.equal(live.match(/voucher_checkout/g)?.length, 2);
assert(live.includes('data-players="2" href="' + fixture.two + '"'));
assert(live.includes('data-players="4" href="' + fixture.four + '"'));
assert.doesNotMatch(live, /coming soon|voucher_inquiry/);
assert.match(live, /"price":60/);
assert.match(live, /"price":100/);
console.log(
  "Checked static pages, inquiry mode, valid product mapping, checkout URL rejection and offer markup."
);
