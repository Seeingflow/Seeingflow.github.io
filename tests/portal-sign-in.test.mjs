import assert from "node:assert/strict";
import test from "node:test";
import {signInDestination} from "../portal-sign-in.js";

const base = "https://staging.seeingflow.app";
const project = "/tenant/example/project/PRJ-11111111-2222-3333-4444-aaaaaaaaaaaa";

test("opens only direct sign-in links for the selected portal", () => {
  assert.equal(signInDestination(base + project, "customer"), base + project + "/");
  assert.equal(signInDestination(base + "/tenant/example/?source=mail#sign-in", "partner"), base + "/tenant/example/");
  assert.equal(signInDestination(base + project, "partner"), null);
  assert.equal(signInDestination(base + "/tenant/example/", "customer"), null);
  assert.equal(signInDestination(base + "/tenant/example/projects", "partner"), null);
  assert.equal(signInDestination("https://unknown.example" + project, "customer"), null);
  assert.equal(signInDestination("https://someone@staging.seeingflow.app" + project, "customer"), null);
  assert.equal(signInDestination(base + project, "__proto__"), null);
});
