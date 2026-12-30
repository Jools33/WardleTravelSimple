// Wardle Travel contact-first demo site: shared header/footer, passcode gate,
// contact options and the message template builder. No build step, so this runs as-is on GitHub Pages.

// ---------- Business details (placeholders until real details are confirmed) ----------

const BUSINESS = {
  name: "Wardle Travel",
  branch: {
    name: "Wardle Travel",
    address: ["1 High Street", "Anytown", "AB1 2CD"],
    phone: "01632 960123",
    email: "hello@example.com",
    // WhatsApp uses the same number so customers only ever need one.
    whatsapp: "01632 960123",
    hours: [
      ["Monday", "09:30 – 17:00"],
      ["Tuesday", "09:30 – 17:00"],
      ["Wednesday", "09:30 – 17:00"],
      ["Thursday", "09:30 – 17:00"],
      ["Friday", "09:30 – 17:00"],
      ["Saturday", "10:00 – 14:00"],
      ["Sunday", "Closed"],
    ],
  },
};

const tel = (phone) => "tel:+44" + phone.replace(/\s/g, "").replace(/^0/, "");
const waUrl = (phone, text = "") =>
  "https://wa.me/44" + phone.replace(/\s/g, "").replace(/^0/, "") + (text ? "?text=" + encodeURIComponent(text) : "");
const mailtoUrl = (email, subject, body) =>
  "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
// The message template sits on the home and contact pages; jump to it in place when it's on this page.
const messageHref = () => (document.querySelector("[data-enquiry]") ? "#message" : "index.html#message");
const directionsUrl = (address) =>
  "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address.join(", "));

// ---------- Passcode gate ----------

// This is only a light hiding mechanism: GitHub Pages is public and the page
// source can still be read. We store a SHA-256 hash rather than the passcode
// itself so it is not sitting in plain text. To change it, hash the new
// passcode (e.g. `echo -n "newcode" | sha256sum`) and paste it here.
const PASSCODE_SHA256 = "ea6dde513590cc54f69da774b646a139f4f07ba5fe6a17b3e9a88cfc5c157c04";
const GATE_KEY = "wt_unlocked";

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function isUnlocked() {
  try {
    return sessionStorage.getItem(GATE_KEY) === PASSCODE_SHA256;
  } catch {
    return false;
  }
}

function renderGate() {
  const gate = document.getElementById("gate");
  gate.innerHTML = `
    <form class="gate-card" id="gate-form">
      <div class="logo">${logoHtml()}</div>
      <h1>Private preview</h1>
      <p>This demo site is not public yet. Enter the passcode to continue.</p>
      <input type="password" id="gate-input" placeholder="Passcode" autocomplete="current-password" autofocus />
      <p class="gate-error" id="gate-error" role="alert"></p>
      <button type="submit" class="btn btn-accent btn-block">Continue</button>
    </form>`;

  const input = document.getElementById("gate-input");
  const error = document.getElementById("gate-error");

  input.addEventListener("input", () => (error.textContent = ""));
  document.getElementById("gate-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const hash = await sha256(input.value.trim());
    if (hash === PASSCODE_SHA256) {
      try {
        sessionStorage.setItem(GATE_KEY, hash);
      } catch {
        /* storage blocked: stay unlocked for this page view only */
      }
      document.documentElement.classList.remove("locked");
      window.scrollTo(0, 0);
    } else {
      error.textContent = "Incorrect passcode.";
      input.select();
    }
  });
  input.focus();
}

// ---------- Shared layout ----------

function logoHtml() {
  return `
    <span class="logo-mark" aria-hidden="true">🧭</span>
    <span class="logo-text"><strong>Wardle Travel</strong><span>Family-run travel agents</span></span>`;
}

const NAV = [
  ["index.html", "Home"],
  ["about.html", "About"],
  ["contact.html", "Contact"],
];

function renderHeader() {
  const current = location.pathname.split("/").pop() || "index.html";
  const b = BUSINESS.branch;
  const links = NAV.map(
    ([href, label]) => `<a href="${href}" class="${href === current ? "active" : ""}">${label}</a>`
  ).join("");

  document.getElementById("site-header").innerHTML = `
    <div class="demo-banner">Demo site · all content, prices and reviews are placeholders</div>
    <div class="topbar">
      <div class="container">
        <span class="topbar-links">
          <span>📞 <a href="${tel(b.phone)}">${b.phone}</a></span>
          <span class="topbar-wa">💬 <a href="${waUrl(b.whatsapp)}" target="_blank" rel="noopener">WhatsApp us</a></span>
        </span>
        <span class="topbar-links topbar-tagline">
          <a href="#" data-placeholder="Facebook page link to be added.">Facebook</a>
          <a href="#" data-placeholder="Instagram link to be added.">Instagram</a>
        </span>
      </div>
    </div>
    <header class="site-header">
      <div class="container">
        <a href="index.html" class="logo" aria-label="Wardle Travel home">${logoHtml()}</a>
        <button class="nav-toggle" id="nav-toggle" aria-label="Open menu" aria-expanded="false">☰</button>
        <nav class="nav" id="nav">
          ${links}
          <a href="${tel(b.phone)}" class="btn btn-primary">📞 Call us</a>
        </nav>
      </div>
    </header>`;

  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("nav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "✕" : "☰";
  });
}

function renderFooter() {
  const year = new Date().getFullYear();
  const b = BUSINESS.branch;
  document.getElementById("site-footer").innerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="index.html" class="logo">${logoHtml()}</a>
            <p>Your local, family-owned independent travel agency. Call, message or pop in and talk to a real person. Placeholder text: sells on behalf of an ABTA member (details to be confirmed).</p>
            <div class="trust-row"><span>ABTA</span><span>ATOL</span></div>
            ${socialHtml()}
          </div>
          <div>
            <h4>Wardle Travel</h4>
            <ul>
              <li><a href="index.html#message">Send us a message</a></li>
              <li><a href="about.html">About us</a></li>
              <li><a href="contact.html">Contact us</a></li>
            </ul>
          </div>
          <div>
            <h4>Policies</h4>
            <ul>
              <li><a href="#" data-placeholder="Terms &amp; conditions to be added.">Terms &amp; conditions</a></li>
              <li><a href="#" data-placeholder="Privacy policy to be added.">Privacy policy</a></li>
              <li><a href="#" data-placeholder="Cookies policy to be added.">Cookies policy</a></li>
              <li><a href="https://www.gov.uk/foreign-travel-advice" target="_blank" rel="noopener">Foreign travel advice</a></li>
              <li><a href="https://travelaware.campaign.gov.uk/" target="_blank" rel="noopener">Travel Aware</a></li>
            </ul>
          </div>
          <div>
            <h4>Visit us</h4>
            <ul>
              <li>${b.address.join("<br>")}</li>
              <li><a href="${tel(b.phone)}">${b.phone}</a></li>
              <li><a href="${waUrl(b.whatsapp)}" target="_blank" rel="noopener">WhatsApp ${b.whatsapp}</a></li>
              <li><a href="mailto:${b.email}">${b.email}</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-legal">
          <p><strong style="color:#e2e8f0">Travel with confidence.</strong> Placeholder text: ABTA membership number, ATOL details and the ABTA Code of Conduct and arbitration information will go here once confirmed.</p>
          <p>© ${year} Wardle Travel. Demo website for stakeholder review. Company number and registered office: placeholder.</p>
        </div>
      </div>
    </footer>
    <div class="modal-backdrop" id="placeholder-modal" role="dialog" aria-modal="true" aria-labelledby="placeholder-title">
      <div class="modal">
        <div class="big">🚧</div>
        <h3 id="placeholder-title">Coming soon</h3>
        <p id="placeholder-text">This is a placeholder in the demo site and isn't connected to anything yet.</p>
        <button class="btn btn-accent" data-close-modal>Got it</button>
      </div>
    </div>
    <nav class="contact-bar" aria-label="Contact us">
      <a href="${tel(b.phone)}"><span>📞</span>Call</a>
      <a href="${waUrl(b.whatsapp)}" target="_blank" rel="noopener"><span>💬</span>WhatsApp</a>
      <a href="${messageHref()}"><span>✉️</span>Message</a>
      <a href="${directionsUrl(b.address)}" target="_blank" rel="noopener"><span>📍</span>Directions</a>
    </nav>`;
}

// ---------- Placeholder interactions ----------

function showPlaceholder(text) {
  const modal = document.getElementById("placeholder-modal");
  document.getElementById("placeholder-text").textContent =
    text || "This is a placeholder in the demo site and isn't connected to anything yet.";
  modal.classList.add("open");
}

function wirePlaceholders() {
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-placeholder]");
    if (trigger) {
      e.preventDefault();
      showPlaceholder(trigger.dataset.placeholder || undefined);
    }
    if (e.target.closest("[data-close-modal]") || e.target.id === "placeholder-modal") {
      document.getElementById("placeholder-modal").classList.remove("open");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") document.getElementById("placeholder-modal")?.classList.remove("open");
  });

  // Every form on the demo is a placeholder: show a friendly message instead of submitting.
  document.querySelectorAll("form[data-demo-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      showPlaceholder(form.dataset.demoForm || undefined);
    });
  });
}

function wireCarousels() {
  document.querySelectorAll("[data-carousel]").forEach((wrap) => {
    const track = wrap.querySelector(".reviews");
    const step = () => track.querySelector(".review").offsetWidth + 20;
    wrap.querySelector("[data-prev]")?.addEventListener("click", () => track.scrollBy({ left: -step() }));
    wrap.querySelector("[data-next]")?.addEventListener("click", () => track.scrollBy({ left: step() }));
  });
}

// Fills any element marked data-branch with the branch card, and
// data-hours with the opening hours table.
function renderBranch() {
  const b = BUSINESS.branch;
  document.querySelectorAll("[data-branch]").forEach((el) => {
    el.innerHTML = `
      <div class="card branch">
        <h3>📍 ${b.name}</h3>
        <dl>
          <dt>Address</dt><dd>${b.address.join("<br>")}</dd>
          <dt>Phone</dt><dd><a href="${tel(b.phone)}">${b.phone}</a></dd>
          <dt>WhatsApp</dt><dd><a href="${waUrl(b.whatsapp)}" target="_blank" rel="noopener">${b.whatsapp}</a></dd>
          <dt>Email</dt><dd><a href="mailto:${b.email}">${b.email}</a></dd>
        </dl>
        <div class="actions">
          <a href="${tel(b.phone)}" class="btn btn-accent">Call us</a>
          <a href="${waUrl(b.whatsapp)}" target="_blank" rel="noopener" class="btn btn-ghost">WhatsApp</a>
          <a href="${directionsUrl(b.address)}" target="_blank" rel="noopener" class="btn btn-ghost">Get directions</a>
          ${el.hasAttribute("data-branch-link") ? '<a href="contact.html" class="btn btn-ghost">Opening hours</a>' : ""}
        </div>
      </div>`;
  });
  document.querySelectorAll("[data-hours]").forEach((el) => {
    el.innerHTML = `
      <table class="hours">
        ${b.hours.map(([day, time]) => `<tr><th>${day}</th><td class="${time === "Closed" ? "closed" : ""}">${time}</td></tr>`).join("")}
      </table>`;
  });
}

// Fills any element marked data-contact-options with the four ways to reach
// the store: phone, WhatsApp, a written message and visiting in person.
function renderContactOptions() {
  const b = BUSINESS.branch;
  const options = [
    ["📞", "Call us", `Speak to the team on <strong>${b.phone}</strong>`, tel(b.phone), "Call now", ""],
    ["💬", "WhatsApp", "Message us on WhatsApp and we'll reply in opening hours", waUrl(b.whatsapp, "Hi Wardle Travel, I'd like some help with a holiday."), "Open WhatsApp", 'target="_blank" rel="noopener"'],
    ["✉️", "Send a message", "Fill in our quick template and email it straight to us", messageHref(), "Write a message", ""],
    ["📍", "Visit the store", `${b.address.join(", ")}. No appointment needed`, directionsUrl(b.address), "Get directions", 'target="_blank" rel="noopener"'],
  ];
  document.querySelectorAll("[data-contact-options]").forEach((el) => {
    el.innerHTML = options
      .map(
        ([icon, title, text, href, cta, attrs]) => `
        <a class="card contact-option" href="${href}" ${attrs}>
          <span class="icon">${icon}</span>
          <strong>${title}</strong>
          <span class="text">${text}</span>
          <span class="cta">${cta} →</span>
        </a>`
      )
      .join("");
  });
}

// The message template: customers fill in a few details and we build a
// ready-written enquiry they can send by email or WhatsApp from their own
// device. No server or booking integration needed.
function renderEnquiryBuilders() {
  const b = BUSINESS.branch;
  document.querySelectorAll("[data-enquiry]").forEach((el, n) => {
    const id = (name) => `q${n}-${name}`;
    el.innerHTML = `
      <form class="card enquiry-card" novalidate>
        <div class="enquiry-grid">
          <div class="field"><label for="${id("name")}">Your name</label><input id="${id("name")}" autocomplete="name" /></div>
          <div class="field"><label for="${id("phone")}">Phone number</label><input id="${id("phone")}" type="tel" autocomplete="tel" /></div>
          <div class="field span-all"><label for="${id("where")}">Where would you like to go?</label><input id="${id("where")}" placeholder="e.g. Tenerife, a Med cruise, not sure yet" /></div>
          <div class="field"><label for="${id("when")}">When?</label><input id="${id("when")}" placeholder="e.g. late May, school holidays" /></div>
          <div class="field">
            <label for="${id("nights")}">How long?</label>
            <select id="${id("nights")}"><option>Not sure</option><option>3–4 nights</option><option selected>7 nights</option><option>10–11 nights</option><option>14 nights</option></select>
          </div>
          <div class="field"><label for="${id("who")}">Who's going?</label><input id="${id("who")}" placeholder="e.g. 2 adults, 2 children (6 and 9)" /></div>
          <div class="field"><label for="${id("budget")}">Rough budget</label><input id="${id("budget")}" placeholder="e.g. around £3,000 total" /></div>
          <div class="field span-all"><label for="${id("extra")}">Anything else?</label><textarea id="${id("extra")}" rows="3" placeholder="Flying from, board basis, special occasions…"></textarea></div>
          <div class="field span-all">
            <span class="label">How should we get back to you?</span>
            <div class="radio-row">
              <label><input type="radio" name="${id("reply")}" value="a phone call" checked /> Phone call</label>
              <label><input type="radio" name="${id("reply")}" value="WhatsApp" /> WhatsApp</label>
              <label><input type="radio" name="${id("reply")}" value="email" /> Email</label>
            </div>
          </div>
        </div>
        <div class="field preview">
          <label for="${id("preview")}">Your message</label>
          <textarea id="${id("preview")}" rows="13"></textarea>
        </div>
        <div class="enquiry-actions">
          <a class="btn btn-primary" data-send-email>✉️ Send by email</a>
          <a class="btn btn-accent" data-send-wa target="_blank" rel="noopener">💬 Send on WhatsApp</a>
          <button type="button" class="btn btn-ghost" data-copy>Copy message</button>
        </div>
        <p class="note">Opens your own email or WhatsApp app with the message ready to send. Nothing is sent until you press send there.</p>
      </form>`;

    const form = el.querySelector("form");
    const preview = el.querySelector(`#${id("preview")}`);
    const emailBtn = el.querySelector("[data-send-email]");
    const waBtn = el.querySelector("[data-send-wa]");
    const val = (name) => el.querySelector(`#${id(name)}`).value.trim();
    let edited = false;

    const build = () => {
      const lines = ["Hi Wardle Travel,", "", "I'd like some help finding a holiday."];
      const details = [
        ["Destination", val("where")],
        ["When", val("when")],
        ["How long", val("nights")],
        ["Who's going", val("who")],
        ["Budget", val("budget")],
      ].filter(([, v]) => v);
      if (details.length) lines.push("", ...details.map(([k, v]) => `${k}: ${v}`));
      if (val("extra")) lines.push("", val("extra"));
      const reply = form.querySelector(`input[name="${id("reply")}"]:checked`).value;
      lines.push("", `Please get back to me by ${reply}${val("phone") ? ` on ${val("phone")}` : ""}.`);
      lines.push("", "Thanks,", val("name") || "");
      return lines.join("\n").trim();
    };

    const sync = () => {
      if (!edited) preview.value = build();
      const subject = `Holiday enquiry${val("where") ? ": " + val("where") : ""}${val("name") ? " from " + val("name") : ""}`;
      emailBtn.href = mailtoUrl(b.email, subject, preview.value);
      waBtn.href = waUrl(b.whatsapp, preview.value);
    };

    form.addEventListener("input", (e) => {
      // Once someone types in the message itself, stop overwriting it.
      if (e.target === preview) edited = true;
      sync();
    });
    form.addEventListener("submit", (e) => e.preventDefault());
    el.querySelector("[data-copy]").addEventListener("click", async (e) => {
      try {
        await navigator.clipboard.writeText(preview.value);
        e.target.textContent = "Copied ✓";
      } catch {
        preview.select();
        e.target.textContent = "Press Ctrl+C to copy";
      }
      setTimeout(() => (e.target.textContent = "Copy message"), 2000);
    });
    sync();
  });
}

// ---------- Boot ----------

document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderFooter();
  renderBranch();
  wirePlaceholders();
  wireCarousels();
  renderContactOptions();
  renderEnquiryBuilders();
  if (document.documentElement.classList.contains("locked")) renderGate();
});

// Decide lock state as early as possible so content never flashes.
if (isUnlocked()) document.documentElement.classList.remove("locked");

// ---------- Social links and latest offers ----------

// Placeholder links until the real Facebook and Instagram pages are confirmed.
const SOCIAL = {
  facebook: "https://www.facebook.com/",
  instagram: "https://www.instagram.com/",
};

const SOCIAL_ICONS = {
  facebook:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.9v3h2.6V21h3z"/></svg>',
  instagram:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21 8.1c-.1-1.6-.4-3-1.6-4.1S16.9 2.6 15.3 2.5c-1.7-.1-5-.1-6.6 0-1.6.1-3 .4-4.1 1.6S3.1 6.5 3 8.1c-.1 1.7-.1 6.1 0 7.8.1 1.6.4 3 1.6 4.1s2.5 1.5 4.1 1.6c1.7.1 5 .1 6.6 0 1.6-.1 3-.4 4.1-1.6s1.5-2.5 1.6-4.1c.1-1.7.1-6.1 0-7.8zm-2.1 9.6a3.1 3.1 0 0 1-1.7 1.7c-1.2.5-4.1.4-5.2.4s-4 .1-5.2-.4a3.1 3.1 0 0 1-1.7-1.7c-.5-1.2-.4-4.1-.4-5.7s-.1-4.5.4-5.7a3.1 3.1 0 0 1 1.7-1.7c1.2-.5 4.1-.4 5.2-.4s4-.1 5.2.4a3.1 3.1 0 0 1 1.7 1.7c.5 1.2.4 4.1.4 5.7s.1 4.5-.4 5.7z"/></svg>',
};

function socialHtml() {
  return `<div class="social-row">${Object.entries(SOCIAL)
    .filter(([, url]) => url)
    .map(
      ([name, url]) =>
        `<a href="${url}" target="_blank" rel="noopener" aria-label="Wardle Travel on ${name[0].toUpperCase() + name.slice(1)}">${SOCIAL_ICONS[name]}</a>`,
    )
    .join("")}</div>`;
}

const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Offers are published from the Wardle Offer Studio, which keeps
// offers/offers.json up to date. The section stays hidden when it's empty.
async function renderOffers() {
  const section = document.querySelector("[data-offers]");
  if (!section) return;
  let data;
  try {
    const res = await fetch("offers/offers.json", { cache: "no-cache" });
    if (!res.ok) return;
    data = await res.json();
  } catch {
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  const offers = (data.offers || []).filter((o) => !o.book_by || o.book_by >= today).slice(0, 6);
  if (!offers.length) return;
  const ask = section.dataset.offers || "contact.html";
  const date = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long" });
  section.querySelector("[data-offer-grid]").innerHTML = offers
    .map(
      (o) => `<article class="offer-card">
        ${o.image ? `<img src="${escapeHtml(o.image)}" alt="" loading="lazy">` : `<div class="offer-card-art"><span>${escapeHtml(o.headline || o.title)}</span></div>`}
        <div class="offer-card-body">
          <span class="kicker">${escapeHtml(o.supplier)}</span>
          <h3>${escapeHtml(o.title)}</h3>
          ${o.price_from ? `<p class="offer-price">${escapeHtml(o.price_from)}</p>` : ""}
          <p class="muted">${escapeHtml(o.summary)}</p>
          <p class="offer-meta">${o.book_by ? `Book by ${date(o.book_by)}` : ""}${o.book_by && o.travel_dates ? " · " : ""}${escapeHtml(o.travel_dates || "")}</p>
          <a class="btn btn-accent" href="${ask}">Ask us about this</a>
        </div>
      </article>`,
    )
    .join("");
  const follow = section.querySelector("[data-follow]");
  if (follow) follow.href = SOCIAL.facebook;
  section.hidden = false;
}

document.addEventListener("DOMContentLoaded", renderOffers);
