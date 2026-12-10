// Run with: node --test scripts/clean-url.test.mjs
// No network, no state: pure string checks.
import { test } from "node:test";
import assert from "node:assert/strict";
import { unwrapLoginWall } from "./clean-url.mjs";

test("ChatGPT login wall with OpenAI tracking becomes the clean business hub URL", () => {
  const live =
    "https://chatgpt.com/auth/login?next=%2Fbusiness-hub%3Futm_source%3Dopenai%26utm_medium%3Dweb%26utm_campaign%3Dbusiness_agents_launch%26utm_content%3Dsmb_launch_primary_cta_term%253Doaitocgpt1%26openaicom-did%3Dd01cdbda-3846-4497-8a67-2cca545ccfd8%26openaicom_referred%3Dtrue";
  assert.equal(unwrapLoginWall(live), "https://chatgpt.com/business-hub");
});

test("login walls on other sites are left exactly as authored", () => {
  for (const raw of [
    "https://example.com/login?redirect=/dashboard",
    "https://example.com/signin?return_to=https%3A%2F%2Fexample.com%2Fa%2Fb%3Fx%3D1",
    "https://example.com/login?next=%2Fwatch%3Fv%3D123",
    "https://partner.example/login?next=%2Foffer%3Futm_content%3Dharry-sanders%23top",
  ]) assert.equal(unwrapLoginWall(raw), raw);
});

test("a ChatGPT login wall to another ChatGPT page unwraps", () => {
  assert.equal(unwrapLoginWall("https://chatgpt.com/auth/login?next=%2Fgpts"), "https://chatgpt.com/gpts");
});

test("a partner link with our own UTMs is left exactly as authored", () => {
  const partner = "https://heytony.ca/rank-week-2026/?utm_source=instagram&utm_medium=partner&utm_campaign=rw-oct26&utm_content=harry-sanders";
  assert.equal(unwrapLoginWall(partner), partner);
});

test("a login page that points at another site is not followed", () => {
  const raw = "https://chatgpt.com/auth/login?next=https%3A%2F%2Fevil.example.net%2F";
  assert.equal(unwrapLoginWall(raw), raw);
});

test("a login page with no target, or a target that is itself a login page, is left alone", () => {
  assert.equal(unwrapLoginWall("https://example.com/login"), "https://example.com/login");
  const loop = "https://example.com/login?next=%2Flogin";
  assert.equal(unwrapLoginWall(loop), loop);
});

test("non-login paths with a next parameter are untouched", () => {
  const raw = "https://example.com/blog/post?next=%2Fother";
  assert.equal(unwrapLoginWall(raw), raw);
  assert.equal(unwrapLoginWall("https://www.youtube.com/watch?v=qks6Bf-N_xg"), "https://www.youtube.com/watch?v=qks6Bf-N_xg");
});

test("garbage in, same garbage out", () => {
  assert.equal(unwrapLoginWall("not a url"), "not a url");
  assert.equal(unwrapLoginWall(""), "");
});
