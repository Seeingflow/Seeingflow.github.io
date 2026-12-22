const data = getSiteData();
const params = new URLSearchParams(window.location.search);
const caseIndex = Number(params.get("case") || 0);
const story = data.stories[caseIndex] || data.stories[0];
const $ = (id) => document.getElementById(id);
const text = (id, value) => { $(id).textContent = value || ""; };
const esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[char]);




const DEFAULT_FOOTER_HREFS = {
  "integrated enterprise management system": "solution-detail.html?solution=0",
  "iot platform": "solution-detail.html?solution=1",
  "ai video analysis": "solution-detail.html?solution=2",
  "drone inspection": "solution-detail.html?solution=3",
  "patrolling robot": "solution-detail.html?solution=4",
  "integrated smart place solution": "solution-detail.html?solution=5",
  "who we are": "company-history.html",
  "contact us": "contact-us.html",
  "contact": "contact-us.html"
};

function getFooterLinkParts(link) {
  if (typeof link === "object" && link) {
    return { label: link.label || link.title || "", href: link.href || "#" };
  }
  const [label, href = ""] = String(link || "").split(">").map((part) => part.trim());
  const fallback = DEFAULT_FOOTER_HREFS[label.toLowerCase()] || "#";
  return { label, href: href || fallback };
}

function footerLinkHtml(link) {
  const { label, href } = getFooterLinkParts(link);
  if (!label) return "";
  const external = /^https?:\/\//i.test(href);
  return `<a href="${esc(href)}" ${external ? 'target="_blank" rel="noopener"' : ""}>${esc(label)}</a>`;
}

function footerSubscribeHtml() {
  return `
    <div class="footer-column-extra">
      <h3>Keep in touch</h3>
      <form class="footer-subscribe" data-request-form data-form-type="Footer keep in touch">
        <input type="email" name="email" placeholder="Work email" aria-label="Work email" required>
        <button class="button small" type="submit">Subscribe</button>
      </form>
    </div>
  `;
}

function renderShell() {
  const logo = $("logoImage");
  if (data.logo) {
    text("brandName", "");
    logo.src = data.logo;
    logo.alt = `${data.brandName} logo`;
    logo.hidden = false;
  } else {
    text("brandName", "");
    logo.hidden = true;
  }
  $("mainNav").innerHTML = data.menu.filter((item) => !item.label.toLowerCase().includes("contact")).map((item) => {
    const href = `index.html${item.href}`;
    return `<a href="${esc(href)}">${esc(item.label)}</a>`;
  }).join("");
  text("headerCta", "Contact us");
  $("headerCta").href = "contact-us.html";
  text("footerBrand", data.brandName);
  text("footerText", data.footerText);
  text("copyright", `© ${new Date().getFullYear()} ${data.brandName}`);
  $("footerColumns").innerHTML = data.footerColumns.map((column, index) => `
    <div>
      <h3>${esc(column.title)}</h3>
      ${column.links.map(footerLinkHtml).join("")}
      ${index === 1 ? footerSubscribeHtml() : ""}
      ${index === 2 ? footerSocialHtml() : ""}
    </div>
  `).join("");
  document.querySelector(".nav-toggle").addEventListener("click", (event) => {
    const open = document.body.classList.toggle("nav-open");
    event.currentTarget.setAttribute("aria-expanded", String(open));
  });
}

function richTextHtml(value = "") {
  const input = String(value || "").trim();
  if (!input) return "";
  const lines = input.split(/\r?\n/);
  const blocks = [];
  let paragraph = [];
  let bullets = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(`<p>${paragraph.map(esc).join("<br>")}</p>`);
    paragraph = [];
  };
  const flushBullets = () => {
    if (!bullets.length) return;
    blocks.push(`<ul>${bullets.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`);
    bullets = [];
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    const bullet = trimmed.match(/^(?:[-*•]|\d+\.)\s+(.+)/);
    if (!trimmed) {
      flushParagraph();
      flushBullets();
      return;
    }
    if (bullet) {
      flushParagraph();
      bullets.push(bullet[1]);
      return;
    }
    flushBullets();
    paragraph.push(trimmed);
  });
  flushParagraph();
  flushBullets();
  return blocks.join("");
}

function richText(id, value, fallback) {
  $(id).innerHTML = richTextHtml(value || fallback);
}

function renderProjectFocus() {
  const focus = Array.isArray(story.projectFocus) && story.projectFocus.length
    ? story.projectFocus
    : ["Operational visibility", "Process consistency", "Better data for decisions"];
  $("caseProjectFocus").innerHTML = focus.map((item) => `<li>${esc(item)}</li>`).join("");
}

function renderCase() {
  const layout = ["split", "panel", "editorial"].includes(story.layout) ? story.layout : "split";
  document.body.classList.add(`case-layout-${layout}`);
  document.title = `${story.title} | Client Case Study`;
  text("caseBreadcrumb", story.title);
  text("caseTitle", story.title);
  richText("caseBrief", story.brief, "Client case overview and project background.");
  text("caseIntroTitle", story.title);
  richText("caseIntroText", story.caseIntro, "Add the full case intro from the admin portal.");
  $("caseImage").src = story.image;
  $("caseImage").alt = story.title;
  renderProjectFocus();
}

renderShell();
renderCase();
