import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const guides = ["Project-Portal", "Staff-App", "Partner-Portal"].map(
  (name) => `documents/Seeingflow-${name}-User-Guide.pdf`
);
const library = "document-library-final-20260805.html";

test("all three public guides appear once under Product in the live data and HTML fallback", () => {
  const context = vm.createContext({
    window: { location: { protocol: "https:" } },
    document: { addEventListener() {} },
    structuredClone
  });
  vm.runInContext(read("site-data.js"), context);
  const entries = vm.runInContext("getSiteData().resources", context);
  const html = read(library);
  assert.equal(entries.filter((entry) => entry.type === "Documents").length, 12);
  assert.equal(entries.filter((entry) => entry.label === "Product" && entry.type === "Documents").length, 8);
  assert.equal([...html.matchAll(/data-document-label="/g)].length, 12);
  for (const path of guides) {
    assert.equal(entries.filter((entry) => entry.body === path && entry.label === "Product").length, 1);
    assert.ok(html.includes(`href="${path}"`));
    assert.equal(read(path).slice(0, 5), "%PDF-");
  }
  for (const path of ["documents/sfd-sm-2503.pdf", "documents/Seeingflow-Global-Admin-Internal-Guide.pdf"]) {
    assert.ok(!entries.some((entry) => entry.body === path));
    assert.ok(!html.includes(path));
    assert.equal(read(path).slice(0, 5), "%PDF-");
  }
});

test("Contact Us retains support and its form, but leaves guide downloads to the library", () => {
  const html = read("contact-us.html");
  for (const path of guides) assert.ok(!html.includes(path));
  assert.match(html, /id="ieam-support"/);
  assert.match(html, /mailto:platform-support@seeingflow\.com/);
  assert.match(html, /id="contactUsRequestForm"/);
  assert.ok(html.includes(library));
});

test("the library renders all guides and opens Contact Us's Product filter", () => {
  const elements = new Map();
  const element = (id) => {
    if (!elements.has(id)) elements.set(id, { addEventListener() {} });
    return elements.get(id);
  };
  const context = vm.createContext({
    window: { location: { protocol: "https:", search: "?label=Product" } },
    document: {
      getElementById: element, querySelector: element, addEventListener() {},
      querySelectorAll(selector) {
        if (selector !== "[data-document-label]") return [];
        return Array.from(element("documentList").innerHTML.matchAll(/data-document-label="([^"]+)"/g),
          ([, documentLabel]) => ({ dataset: { documentLabel } }));
      }
    },
    structuredClone,
    URLSearchParams
  });
  for (const file of ["site-data.js", "footer-social.js", "document-list-filter-state-20260805.js"]) {
    vm.runInContext(read(file), context);
  }
  assert.equal(element("documentCount").textContent, "8 files in Product");
  for (const path of guides) assert.ok(element("documentList").innerHTML.includes(`href="${path}"`));
});
