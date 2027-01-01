import assert from "node:assert/strict";
import test from "node:test";
import { gatewayLinks, parseImportedLinks } from "../link-import.mjs";

const ownerHost = "home.example.github.io";
const gatewayHost = "gateway.example.test";

function importHash(value) {
  const encoded = Buffer.from(JSON.stringify(value)).toString("base64url");
  return `#links=${encoded}`;
}

test("accepts HTTPS links on the owner pages and current gateway", () => {
  const result = parseImportedLinks(importHash({
    money: "https://home.example.github.io/money/",
    life: "https://gateway.example.test/life/"
  }), ownerHost, gatewayHost);

  assert.deepEqual(result, {
    ok: true,
    links: {
      money: "https://home.example.github.io/money/",
      life: "https://gateway.example.test/life/"
    }
  });
});

test("rejects links on other hosts, non-HTTPS URLs, credentials, and nonstandard ports", () => {
  for (const address of [
    "https://other.example.test/",
    "http://home.example.github.io/",
    "https://user@home.example.github.io/",
    "https://home.example.github.io:444/"
  ]) {
    assert.equal(parseImportedLinks(importHash({ money: address }), ownerHost, gatewayHost).ok, false);
  }
});

test("rejects an entire import if any provided link is not allowed", () => {
  const result = parseImportedLinks(importHash({
    money: "https://home.example.github.io/money/",
    life: "https://other.example.test/life/"
  }), ownerHost, gatewayHost);

  assert.equal(result.ok, false);
});

test("keeps a valid single-app import", () => {
  assert.deepEqual(
    parseImportedLinks(importHash({ life: "https://home.example.github.io/life/" }), ownerHost),
    { ok: true, links: { life: "https://home.example.github.io/life/" } }
  );
});

test("rejects malformed or empty import data", () => {
  assert.equal(parseImportedLinks("#links=not-json", ownerHost).ok, false);
  assert.equal(parseImportedLinks(importHash([]), ownerHost).ok, false);
  assert.equal(parseImportedLinks(importHash({ money: "" }), ownerHost).ok, false);
  assert.equal(parseImportedLinks("#links=", ownerHost).ok, false);
});

test("gateway reloads use confirmed imported links instead of default routes", () => {
  assert.deepEqual(gatewayLinks("https://gateway.example.test", {
    money: "https://home.example.github.io/money/",
    life: "https://gateway.example.test/life/"
  }, ownerHost), {
    money: "https://home.example.github.io/money/",
    life: "https://gateway.example.test/life/"
  });
});

test("gateway defaults remain for missing or unapproved stored links", () => {
  assert.deepEqual(gatewayLinks("https://gateway.example.test", {
    money: "https://other.example.test/money/",
    life: "http://gateway.example.test/life/"
  }, ownerHost), {
    money: "https://gateway.example.test/money/",
    life: "https://gateway.example.test/life/"
  });
  assert.deepEqual(gatewayLinks("https://gateway.example.test", null, ownerHost), {
    money: "https://gateway.example.test/money/",
    life: "https://gateway.example.test/life/"
  });
});
