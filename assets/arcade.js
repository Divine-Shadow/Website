// The server-rendered links and all booking information work without JavaScript.
const menu = document.querySelector("#menu");
const nav = document.querySelector("#navigation");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
if (menu && nav) {
  menu.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));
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

// Only live pages send analytics. Confirmation of an actual sale belongs to Gift Up.
if (
  location.hostname === "billscrib.com" &&
  navigator.globalPrivacyControl !== true &&
  navigator.doNotTrack !== "1"
) {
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
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[data-event],a[href^="https://customer.springboardvr.com/reserve/"]');
    if (!link) return;
    gtag("event", link.dataset.event || "book_session", {
      source_page: location.pathname,
      ...(link.dataset.players ? { group_size: Number(link.dataset.players) } : {}),
    });
  });
}
