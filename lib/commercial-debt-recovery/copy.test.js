import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { guideCopy } from "./copy.js";
import { OFFICIAL_SOURCES } from "./sources.js";

const BANNED_PHRASES = ["pas encore en vigueur", "not yet in force"];
const DASH_PATTERN = /[\u2013\u2014]/;

function collectStrings(value, out = []) {
  if (typeof value === "string") {
    out.push(value);
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
    return out;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectStrings(item, out);
  }
  return out;
}

describe("OFFICIAL_SOURCES PRCCI entry-into-force sources", () => {
  it("includes arrete2026_12_09 and cncjPrcci with exact URLs", () => {
    assert.equal(
      OFFICIAL_SOURCES.arrete2026_12_09.url,
      "https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000055279590"
    );
    assert.equal(
      OFFICIAL_SOURCES.cncjPrcci.url,
      "https://commissaire-justice.fr/gerer-un-impaye/recouvrer-une-creance-non-contestee-entre-commercants/"
    );
  });
});

describe("guideCopy in-force messaging", () => {
  for (const lang of ["fr", "en"]) {
    it(`${lang}: does not use pre-entry-into-force wording`, () => {
      const strings = collectStrings(guideCopy[lang]);
      for (const text of strings) {
        for (const phrase of BANNED_PHRASES) {
          assert.ok(
            !text.toLowerCase().includes(phrase),
            `Found "${phrase}" in ${lang} copy: ${text.slice(0, 80)}`
          );
        }
      }
    });

    it(`${lang}: does not use em or en dashes`, () => {
      const strings = collectStrings(guideCopy[lang]);
      for (const text of strings) {
        assert.ok(
          !DASH_PATTERN.test(text),
          `${lang} copy contains an em/en dash: ${text.slice(0, 80)}`
        );
      }
    });
  }

  it("fr: mentions entry into force on 19 December 2026", () => {
    assert.match(guideCopy.fr.inForceBody, /19 décembre 2026/);
    assert.match(guideCopy.fr.metaDesc, /19 décembre 2026/);
  });

  it("en: mentions entry into force on 19 December 2026", () => {
    const enText = collectStrings(guideCopy.en).join(" ");
    assert.match(enText, /19 December 2026/);
  });
});