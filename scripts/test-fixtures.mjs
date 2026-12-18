import assert from "node:assert/strict"
import { mkdtempSync, cpSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { readFileSync } from "node:fs"
import { spawnSync } from "node:child_process"
import { KINDS, validateMeta, validatePayload } from "./resource.mjs"

const root = resolve(process.cwd())
const validate = join(root, "scripts", "validate.mjs")

const validMeta = {
  title: "Fixture",
  author: "Fixture",
  version: "1.0.0",
  releaseDate: "2026-11-24",
  updateDate: "2026-11-24",
  official: false,
  legacy: false,
  featured: false,
  tags: ["fixture"],
  gameVersion: "0.10.1",
  license: "CC-BY-4.0",
  imageSetUrl: "https://example.com/fixture-images.zip",
  imagePackTitle: "Fixture Images",
}

assert.deepEqual(validateMeta(validMeta), [])

const expectMetaError = (label, overrides, message) => {
  const errors = validateMeta({ ...validMeta, ...overrides })
  assert.ok(errors.includes(message), `${label}: expected "${message}", got ${JSON.stringify(errors)}`)
  console.log(`${label}: passed`)
}

expectMetaError("missing release date", { releaseDate: undefined }, "meta.json releaseDate must be a valid YYYY-MM-DD date")
expectMetaError("invalid update date", { updateDate: "2026-02-30" }, "meta.json updateDate must be a valid YYYY-MM-DD date")
expectMetaError("update before release", { releaseDate: "2026-11-25" }, "meta.json updateDate must be on or after releaseDate")
expectMetaError("non-boolean official", { official: "true" }, "meta.json official must be a boolean")
expectMetaError("missing legacy", { legacy: undefined }, "meta.json legacy must be a boolean")
expectMetaError("non-boolean legacy", { legacy: "true" }, "meta.json legacy must be a boolean")
expectMetaError("missing featured", { featured: undefined }, "meta.json featured must be a boolean")
expectMetaError("non-boolean featured", { featured: "true" }, "meta.json featured must be a boolean")
expectMetaError("removed verified", { verified: true }, "meta.json verified is no longer supported; use featured")
expectMetaError("missing image pack title", { imagePackTitle: undefined }, "meta.json imagePackTitle is required when imageSetUrl is set")
expectMetaError("empty image pack title", { imagePackTitle: " " }, "meta.json imagePackTitle must be a non-empty string up to 120 characters")

const template = (kind) => {
  const { folder, ext } = KINDS[kind]
  const raw = readFileSync(join(root, folder, "_template", `your-slug.${ext}`), "utf8")
  return { raw, data: JSON.parse(raw) }
}

for (const kind of ["match", "segment", "line", "arena"]) {
  const { raw, data } = template(kind)
  assert.deepEqual(validatePayload(kind, data, raw), [], `${kind} template payload`)
  console.log(`${kind} template payload: passed`)
}

const expectPayloadError = (label, kind, mutate, message) => {
  const { raw, data } = template(kind)
  const errors = validatePayload(kind, mutate(structuredClone(data)), raw)
  assert.ok(errors.some((error) => error.includes(message)), `${label}: expected "${message}", got ${JSON.stringify(errors)}`)
  console.log(`${label}: passed`)
}

expectPayloadError("lines bad format", "line", (d) => ({ ...d, format: "bbtheme" }), "bad format marker")
expectPayloadError("lines bad category", "line", (d) => ({ ...d, category: "nope" }), "valid category")
expectPayloadError("lines gimmickType outside gimmick", "line", (d) => ({ ...d, gimmickType: "monster" }), "only allowed when category is 'gimmick'")
expectPayloadError("lines duplicate id", "line", (d) => ({ ...d, lines: [d.lines[0], d.lines[0]] }), "Duplicate line id")
expectPayloadError("lines unknown part type", "line", (d) => ({ ...d, partTypes: ["wrestle"] }), "Unknown part type")
expectPayloadError("segment bad location", "segment", (d) => ({ ...d, location: "moon" }), "location")
expectPayloadError("segment part minutes", "segment", (d) => ({ ...d, parts: [{ ...d.parts[0], minutes: 21 }] }), "minutes")
expectPayloadError("segment unsafe line file", "segment", (d) => ({ ...d, lineFiles: ["../evil.bblines"] }), "Unsafe line file reference")
expectPayloadError("match missing matchType", "match", (d) => ({ format: d.format, version: d.version }), "matchType object")
expectPayloadError("match ai bookable", "match", (d) => ({ ...d, matchType: { ...d.matchType, aiBookable: true } }), "aiBookable must be false")
expectPayloadError("arena pack not an array", "arena", (d) => ({ arenas: d }), "JSON array of arena objects")
expectPayloadError("arena duplicate id", "arena", (d) => [d[0], d[0]], "Duplicate arena id")

const expectFail = (label, dir) => {
  const result = spawnSync(process.execPath, [validate, dir], { encoding: "utf8" })
  if (result.status === 0) {
    console.error(`${label} was expected to fail and passed`)
    process.exit(1)
  }
  if (!result.stderr.trim()) {
    console.error(`${label} failed without an error message`)
    process.exit(1)
  }
  console.log(`${label}: failed as expected`)
}

const good = mkdtempSync(join(tmpdir(), "bb-market-"))
for (const { folder } of Object.values(KINDS))
  cpSync(join(root, folder), join(good, folder), { recursive: true })
const goodResult = spawnSync(process.execPath, [validate, good], { encoding: "utf8" })
rmSync(good, { recursive: true, force: true })
if (goodResult.status !== 0) {
  console.error(goodResult.stderr)
  process.exit(1)
}
console.log("valid catalogue: passed")

expectFail("missing image", join(root, "fixtures", "missing-image"))
expectFail("malformed payload", join(root, "fixtures", "malformed"))
