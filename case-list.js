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

function plainSummary(value = "") {
  return String(value || "").replace(/\r?\n+/g, " ").replace(/^[-*•]\s+/gm, "").trim();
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

function renderCases() {
  const cases = data.stories || [];
  text("caseCount", `${cases.length} ${cases.length === 1 ? "case" : "cases"} available`);
  $("caseList").innerHTML = cases.length ? cases.map((story, index) => `
    <article class="document-item ${index === 0 ? "featured-document" : ""}">
      ${story.image ? `<img class="repository-list-image" src="${esc(story.image)}" alt="${esc(story.title)}">` : `<div class="document-file-icon">CASE</div>`}
      <div>
        <div class="document-meta">
          <span>Case ${index + 1}</span>
          ${index === 0 ? "<span>Featured</span>" : ""}
        </div>
        <h3>${esc(story.title)}</h3>
        <p>${esc(plainSummary(story.brief || story.caseIntro || "Client case content can be edited in admin."))}</p>
      </div>
      <a class="button small" href="case-study.html?case=${index}">View case</a>
    </article>
  `).join("") : `
    <article class="document-item">
      <div class="document-file-icon">CASE</div>
      <div>
        <div class="document-meta"><span>No cases</span></div>
        <h3>Add client cases in admin</h3>
        <p>Create case rows in the Stories admin section.</p>
      </div>
    </article>
  `;
}

renderShell();
renderCases();
