const data = getSiteData();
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
  text("brandName", "");
  if (data.logo) {
    logo.src = data.logo;
    logo.alt = `${data.brandName} logo`;
    logo.hidden = false;
  } else {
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

function getNewsDateValue(item) {
  return String(item.date || "").trim();
}

function getNewsTimestamp(item) {
  const value = getNewsDateValue(item);
  if (!value) return 0;
  const normalized = /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value;
  const time = Date.parse(normalized);
  return Number.isNaN(time) ? 0 : time;
}

function renderNews() {
  const news = data.resources
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => normalizeCategory(item.type) === "news")
    .sort((a, b) => getNewsTimestamp(b.item) - getNewsTimestamp(a.item));

  text("newsCount", `${news.length} ${news.length === 1 ? "item" : "items"} available`);
  $("newsList").innerHTML = news.length ? news.map(({ item, index }, listIndex) => `
    <article class="document-item ${listIndex === 0 ? "featured-document" : ""}">
      <div class="document-file-icon">NEWS</div>
      <div>
        <div class="document-meta">
          <span>${esc(getNewsDateValue(item) || "Undated")}</span>
          ${listIndex === 0 ? "<span>Latest</span>" : ""}
        </div>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.text)}</p>
      </div>
      <a class="button small" href="resource-detail.html?resource=${index}">Read more</a>
    </article>
  `).join("") : `
    <article class="document-item">
      <div class="document-file-icon">NEWS</div>
      <div>
        <div class="document-meta"><span>No news</span></div>
        <h3>Add news in admin</h3>
        <p>Create news rows in the Resources admin section using the News category.</p>
      </div>
    </article>
  `;
}

renderShell();
renderNews();
