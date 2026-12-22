const data = getSiteData();
const params = new URLSearchParams(window.location.search);
const resourceIndex = Number(params.get("resource") || 0);
const resource = data.resources[resourceIndex] || data.resources[0];
const $ = (id) => document.getElementById(id);
const text = (id, value) => { $(id).textContent = value || ""; };
const esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[char]);

function normalizeCategory(value = "") {
  return String(value).toLowerCase().replace(/[^a-z]/g, "");
}

function redirectCategoryResource() {
  const category = normalizeCategory(resource.type);
  if (category === "documents") {
    window.location.replace("document-library-final-20260805.html");
    return;
  }
  if (category === "clientcases" && resource.body) {
    window.location.replace(resource.body);
  }
}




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

function renderResource() {
  const layout = ["split", "panel", "editorial"].includes(resource.layout) ? resource.layout : "split";
  document.body.classList.add(`case-layout-${layout}`);
  document.title = `${resource.title} | Resource`;
  text("resourceBreadcrumb", resource.title);
  text("resourceType", resource.type);
  text("resourceTitle", resource.title);
  text("resourceSummary", resource.text);
  text("resourceIntroTitle", resource.title);
  text("resourceBody", resource.body || resource.text || "Add the full resource body from the admin portal.");
  $("resourceImage").src = resource.image;
  $("resourceImage").alt = resource.title;
}

renderShell();
redirectCategoryResource();
renderResource();
