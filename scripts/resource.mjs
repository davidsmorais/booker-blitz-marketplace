import { createHash } from "node:crypto"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { basename, extname, join } from "node:path"

export const REPO = "davidsmorais/booker-blitz-marketplace"
export const BOOKER_BLITZ_REPO = "davidsmorais/booker-blitz"
export const RAW_ROOT = `https://raw.githubusercontent.com/${REPO}/main`

export const githubHeaders = () => {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "booker-blitz-marketplace",
  }
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  return headers
}
export const MAX_IMAGE_BYTES = 512 * 1024
export const MAX_BBDB_BYTES = 16 * 1024 * 1024
export const MAX_BBTHEME_BYTES = 8 * 1024 * 1024
export const MAX_BBARENAS_BYTES = 8 * 1024 * 1024
export const MAX_BBMATCH_BYTES = 1024 * 1024
export const MAX_BBSEGMENT_BYTES = 8 * 1024 * 1024
export const MAX_BBLINES_BYTES = 2 * 1024 * 1024

// One row per resource kind: where it lives, its file extension, and its size cap.
export const KINDS = {
  theme: { folder: "themes", ext: "bbtheme", cap: MAX_BBTHEME_BYTES },
  database: { folder: "databases", ext: "bbdb", cap: MAX_BBDB_BYTES },
  match: { folder: "matches", ext: "bbmatch", cap: MAX_BBMATCH_BYTES },
  segment: { folder: "segments", ext: "bbsegment", cap: MAX_BBSEGMENT_BYTES },
  line: { folder: "lines", ext: "bblines", cap: MAX_BBLINES_BYTES },
  arena: { folder: "arenas", ext: "bbarenas", cap: MAX_BBARENAS_BYTES },
}
export const KIND_FOLDERS = Object.values(KINDS).map((kind) => kind.folder)
export const MAX_README_CHARS = 12_000
export const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp"])
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const HEX_COLOR = /^#[0-9a-fA-F]{6}$/
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
export const THEME_SLOTS = [
  "wp/1.png",
  "wp/2.png",
  "wp/3.png",
  "wp/4.png",
  "wp/5.png",
  "wp/contract-table.png",
]
export const BBDB_ARRAY_FILES = [
  "wrestlers.json",
  "promotions.json",
  "contracts.json",
  "arenas.json",
  "alliances.json",
]
export const BBDB_OBJECT_FILES = ["save_meta.json", "datapack.json"]

export const ARENA_BASES = [
  "Angola", "Argentina", "Australia", "Austria", "Belarus", "Belgium", "Brazil", "Canada",
  "Celebrity", "Chile", "China", "Croatia", "Czechia", "Denmark", "Egypt", "Europe", "France",
  "Germany", "Greece", "Hungary", "India", "Iran", "Ireland", "Italy", "Japan", "Lithuania",
  "Mexico", "Mongolia", "Netherlands", "New Zealand", "Nigeria", "Norway", "Other", "Peru",
  "Philippines", "Poland", "Portugal", "Russia", "Samoa", "Senegal", "South Africa",
  "South Korea", "Spain", "Sweden", "Switzerland", "Turkey", "UAE", "UK", "USA",
]
export const ARENA_LIGHTING = ["dramatic", "flat", "neon"]
export const LINE_CATEGORIES = ["solo", "pair", "neutral", "gimmick", "confrontation", "group"]
export const GIMMICK_TYPES = [
  "monster",
  "technician",
  "comedy",
  "cult-leader",
  "celebrity",
  "fighter",
  "daredevil",
  "authority",
  "rebel",
]
export const PART_TYPES = [
  "interview",
  "promo",
  "confrontation",
  "interruption",
  "fight",
  "announcement",
  "video_production",
  "training_highlight",
  "teaser",
  "injury",
  "hype",
]
export const SEGMENT_ICONS = [
  "file-signature",
  "mic",
  "megaphone",
  "swords",
  "siren",
  "clapperboard",
  "tv",
  "camera",
  "heart-pulse",
  "users",
  "handshake",
  "flame",
  "zap",
  "shield",
  "star",
  "crown",
  "trophy",
  "skull",
  "drama",
]
export const MATCH_STRUCTURES = ["none", "cage", "cell", "chamber", "double-ring", "ladder", "tlc"]
export const SEGMENT_LOCATIONS = ["ring", "backstage", "outside", "video"]
export const SEGMENT_TALENT_ROLES = ["speaker", "muscle", "interrupter"]
export const KEY_STAFF_KEYS = [
  "gm",
  "booker",
  "owner",
  "medicTeam",
  "scouts",
  "roadAgent",
  "trainers",
  "writers",
  "interviewer",
  "ringAnnouncers",
  "commentators",
  "referees",
]
const LINE_FILE_PATTERN = /^[A-Za-z0-9._-]+\.bblines$/

const isRecord = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const isIsoDate = (value) => {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export const sha256 = (buffer) => createHash("sha256").update(buffer).digest("hex")

export const excerpt = (markdown) => {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/[#>*_`]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
  return plain.length > 280 ? `${plain.slice(0, 279)}…` : plain
}

const push = (errors, message) => {
  errors.push(message)
}

export const validateMeta = (meta) => {
  const errors = []
  if (!isRecord(meta)) return ["meta.json must be a JSON object"]
  if (typeof meta.title !== "string" || meta.title.trim().length === 0)
    push(errors, "meta.json title is missing")
  if (typeof meta.author !== "string" || meta.author.trim().length === 0)
    push(errors, "meta.json author is missing")
  if (typeof meta.version !== "string" || meta.version.trim().length === 0)
    push(errors, "meta.json version is missing")
  for (const field of ["releaseDate", "updateDate"]) {
    if (!isIsoDate(meta[field]))
      push(errors, `meta.json ${field} must be a valid YYYY-MM-DD date`)
  }
  if (isIsoDate(meta.releaseDate) && isIsoDate(meta.updateDate) && meta.updateDate < meta.releaseDate)
    push(errors, "meta.json updateDate must be on or after releaseDate")
  for (const field of ["official", "legacy", "featured"]) {
    if (typeof meta[field] !== "boolean")
      push(errors, `meta.json ${field} must be a boolean`)
  }
  if (typeof meta.gameVersion !== "string" || meta.gameVersion.trim().length === 0)
    push(errors, "meta.json gameVersion is missing")
  if (meta.license !== "CC-BY-4.0")
    push(errors, "meta.json license must be CC-BY-4.0")
  if (!Array.isArray(meta.tags) || meta.tags.length === 0 || meta.tags.some((tag) => typeof tag !== "string" || tag.trim().length === 0))
    push(errors, "meta.json tags must be a non-empty list of strings")
  if (meta.imageSetUrl !== undefined && (typeof meta.imageSetUrl !== "string" || meta.imageSetUrl.trim().length === 0))
    push(errors, "meta.json imageSetUrl must be a non-empty string")
  if (meta.imageSetUrl !== undefined && meta.imagePackTitle === undefined)
    push(errors, "meta.json imagePackTitle is required when imageSetUrl is set")
  if (meta.imagePackTitle !== undefined && (typeof meta.imagePackTitle !== "string" || meta.imagePackTitle.trim().length === 0 || meta.imagePackTitle.length > 120))
    push(errors, "meta.json imagePackTitle must be a non-empty string up to 120 characters")
  if (meta.downloadUrl !== undefined && (typeof meta.downloadUrl !== "string" || !/^https:\/\//.test(meta.downloadUrl)))
    push(errors, "meta.json downloadUrl must be an https URL")
  if (meta.links !== undefined) {
    if (!Array.isArray(meta.links) || meta.links.length === 0 || meta.links.length > 8)
      push(errors, "meta.json links must be a list of 1 to 8 entries")
    else
      meta.links.forEach((link, i) => {
        if (!isRecord(link)) return push(errors, `meta.json links[${i}] must be an object`)
        if (typeof link.label !== "string" || link.label.trim().length === 0 || link.label.length > 60)
          push(errors, `meta.json links[${i}].label must be a non-empty string up to 60 characters`)
        if (typeof link.url !== "string" || !/^https:\/\//.test(link.url))
          push(errors, `meta.json links[${i}].url must be an https URL`)
      })
  }
  if (meta.verified !== undefined)
    push(errors, "meta.json verified is no longer supported; use featured")
  return errors
}

export const validateThemePayload = (data) => {
  const errors = []
  if (!isRecord(data)) return ["Theme file must be a JSON object"]
  if (data.format !== "bbtheme") push(errors, "Not a .bbtheme file (bad format marker)")
  if (data.version !== 1) push(errors, "Unsupported theme version (expected 1)")
  if (typeof data.name !== "string" || data.name.trim().length === 0)
    push(errors, "Theme must have a non-empty name")
  if (!isRecord(data.colors)) {
    push(errors, "Theme must include a colors object")
    return errors
  }
  for (const key of ["primary", "secondary", "accent"]) {
    if (!HEX_COLOR.test(data.colors[key] ?? ""))
      push(errors, `colors.${key} must be a #rrggbb hex color`)
  }
  if (typeof data.colors.hueRotation !== "number" || data.colors.hueRotation < 0 || data.colors.hueRotation > 360)
    push(errors, "colors.hueRotation must be a number between 0 and 360")
  if (data.colors.mode !== undefined && data.colors.mode !== "light" && data.colors.mode !== "dark")
    push(errors, "colors.mode must be 'light' or 'dark'")
  if (data.backgrounds !== undefined) {
    if (!isRecord(data.backgrounds)) push(errors, "backgrounds must be an object")
    else {
      for (const [slot, value] of Object.entries(data.backgrounds)) {
        if (!THEME_SLOTS.includes(slot)) push(errors, `Unknown background slot: ${slot}`)
        if (typeof value !== "string" || !value.startsWith("data:image/") || !value.includes(";base64,"))
          push(errors, `Background ${slot} must be a data:image URL`)
      }
    }
  }
  return errors
}

export const validateDatabasePayload = (data, rawText) => {
  const errors = []
  if (rawText.includes("data:image/"))
    push(errors, "Database must not embed images. Host them elsewhere and name the hosts in the README")
  if (!isRecord(data)) return ["Database file must be a JSON object", ...errors]
  if (data.format !== "bbdb") push(errors, "Not a .bbdb file (bad format marker)")
  if (data.version !== 1) push(errors, "Unsupported database version (expected 1)")
  if (typeof data.name !== "string" || data.name.trim().length === 0)
    push(errors, "Database must have a non-empty name")
  if (!isRecord(data.files)) {
    push(errors, "Database must include a files object")
    return errors
  }
  for (const fileName of BBDB_ARRAY_FILES) {
    const value = data.files[fileName]
    if (value === undefined) continue
    if (!Array.isArray(value)) push(errors, `${fileName} must be an array`)
    else if (value.some((item) => !isRecord(item)))
      push(errors, `${fileName} entries must be objects`)
  }
  for (const fileName of BBDB_OBJECT_FILES) {
    const value = data.files[fileName]
    if (value !== undefined && !isRecord(value))
      push(errors, `${fileName} must be an object`)
  }
  const unknown = Object.keys(data.files).filter(
    (name) => !BBDB_ARRAY_FILES.includes(name) && !BBDB_OBJECT_FILES.includes(name),
  )
  for (const name of unknown) push(errors, `Unknown database file: ${name}`)
  if (!data.files["wrestlers.json"] && !data.files["promotions.json"])
    push(errors, "Database has no wrestlers.json or promotions.json")
  return errors
}

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0
const isIndex = (value) => Number.isInteger(value) && value >= 0
const isAnchor = (value) =>
  value === "neutral" || (isRecord(value) && isIndex(value.side) && isIndex(value.slot))

// Mirrors validateBblinesEntry in the game (src/types/bblines.ts).
export const validateLineEntry = (entry, where = "line") => {
  if (!isRecord(entry)) return [`${where} must be an object`]
  if (!isNonEmptyString(entry.id)) return [`${where} must have a non-empty id`]
  const label = `${where} "${entry.id}"`
  const errors = []
  if (entry.kind === "script") {
    if (!isNonEmptyString(entry.phrase)) push(errors, `${label} must have a non-empty phrase`)
    if (entry.voice !== undefined && entry.voice !== "dialogue" && entry.voice !== "narration")
      push(errors, `${label} voice must be 'dialogue' or 'narration'`)
    if (entry.isInterruption !== undefined && typeof entry.isInterruption !== "boolean")
      push(errors, `${label} isInterruption must be a boolean`)
    for (const field of ["actorAnchor", "targetAnchor"]) {
      if (entry[field] !== undefined && !isAnchor(entry[field]))
        push(errors, `${label} ${field} must be {side, slot} or 'neutral'`)
    }
  } else if (entry.kind === "beat") {
    if (!isNonEmptyString(entry.beatText)) push(errors, `${label} must have a non-empty beatText`)
    for (const field of ["actorSide", "targetSide"]) {
      if (entry[field] !== undefined && !isIndex(entry[field]))
        push(errors, `${label} ${field} must be a non-negative integer`)
    }
  } else {
    push(errors, `${label} kind must be 'script' or 'beat'`)
  }
  return errors
}

export const validateLinesPayload = (data) => {
  const errors = []
  if (!isRecord(data)) return ["Lines file must be a JSON object"]
  if (data.format !== "bblines") push(errors, "Not a .bblines file (bad format marker)")
  if (data.version !== 1) push(errors, "Unsupported lines version (expected 1)")
  if (!isNonEmptyString(data.name)) push(errors, "Lines file must have a non-empty name")
  if (!LINE_CATEGORIES.includes(data.category)) push(errors, "Lines file must have a valid category")
  if (data.gimmickType !== undefined) {
    if (data.category !== "gimmick") push(errors, "gimmickType is only allowed when category is 'gimmick'")
    if (!GIMMICK_TYPES.includes(data.gimmickType)) push(errors, "gimmickType must be a valid gimmick type")
  }
  if (!Array.isArray(data.partTypes) || data.partTypes.length === 0)
    push(errors, "Lines file must have a non-empty partTypes array")
  else
    for (const partType of data.partTypes)
      if (!PART_TYPES.includes(partType)) push(errors, `Unknown part type: ${String(partType)}`)
  if (!Array.isArray(data.lines) || data.lines.length === 0)
    push(errors, "Lines file must have a non-empty lines array")
  else {
    const ids = new Set()
    for (const entry of data.lines) {
      errors.push(...validateLineEntry(entry))
      if (isRecord(entry) && isNonEmptyString(entry.id)) {
        if (ids.has(entry.id.trim())) push(errors, `Duplicate line id "${entry.id}"`)
        ids.add(entry.id.trim())
      }
    }
  }
  return errors
}

const validateSegmentPart = (part, index) => {
  const where = `parts[${index}]`
  if (!isRecord(part)) return [`${where} must be an object`]
  const errors = []
  if (!PART_TYPES.includes(part.type)) push(errors, `${where} has unknown part type: ${String(part.type)}`)
  if (!Number.isInteger(part.minutes) || part.minutes < 1 || part.minutes > 20)
    push(errors, `${where} minutes must be an integer between 1 and 20`)
  if (!isIndex(part.order)) push(errors, `${where} order must be a non-negative integer`)
  for (const field of ["targetSide", "koSide"]) {
    if (part[field] !== undefined && !isIndex(part[field]))
      push(errors, `${where} ${field} must be a non-negative integer`)
  }
  if (part.security !== undefined && typeof part.security !== "boolean")
    push(errors, `${where} security must be a boolean`)
  if (part.neutralRoles !== undefined) {
    if (!Array.isArray(part.neutralRoles)) push(errors, `${where} neutralRoles must be an array`)
    else
      for (const role of part.neutralRoles)
        if (!KEY_STAFF_KEYS.includes(role)) push(errors, `${where} has unknown neutral role: ${String(role)}`)
  }
  if (part.lines !== undefined) {
    if (!Array.isArray(part.lines)) push(errors, `${where} lines must be an array`)
    else
      part.lines.forEach((line, i) => {
        if (!isRecord(line)) return push(errors, `${where} lines[${i}] must be an object`)
        if (!isNonEmptyString(line.phrase)) push(errors, `${where} lines[${i}] must have a non-empty phrase`)
        for (const field of ["side", "slot", "index"])
          if (!isIndex(line[field])) push(errors, `${where} lines[${i}] ${field} must be a non-negative integer`)
        if (line.isInterruption !== undefined && typeof line.isInterruption !== "boolean")
          push(errors, `${where} lines[${i}] isInterruption must be a boolean`)
      })
  }
  if (part.beats !== undefined) {
    if (!Array.isArray(part.beats)) push(errors, `${where} beats must be an array`)
    else
      part.beats.forEach((beat, i) => {
        if (!isRecord(beat)) return push(errors, `${where} beats[${i}] must be an object`)
        if (!isNonEmptyString(beat.text)) push(errors, `${where} beats[${i}] must have a non-empty text`)
        for (const field of ["actorSide", "targetSide"])
          if (beat[field] !== undefined && !isIndex(beat[field]))
            push(errors, `${where} beats[${i}] ${field} must be a non-negative integer`)
      })
  }
  return errors
}

// Mirrors validateBbsegmentFile in the game (src/types/bbsegment.ts).
export const validateSegmentPayload = (data) => {
  const errors = []
  if (!isRecord(data)) return ["Segment file must be a JSON object"]
  if (data.format !== "bbsegment") push(errors, "Not a .bbsegment file (bad format marker)")
  if (data.version !== 1) push(errors, "Unsupported segment version (expected 1)")
  if (!isNonEmptyString(data.name)) push(errors, "Segment file must have a non-empty name")
  if (data.icon !== undefined && !SEGMENT_ICONS.includes(data.icon)) push(errors, "Segment file icon is not a known icon")
  if (!SEGMENT_LOCATIONS.includes(data.location))
    push(errors, "Segment file location must be 'ring', 'backstage', 'outside' or 'video'")
  if (typeof data.noSides !== "boolean") push(errors, "Segment file noSides must be a boolean")
  if (!isIndex(data.durationMinutes)) push(errors, "Segment file durationMinutes must be a non-negative integer")
  if (data.sideCount !== undefined && !isIndex(data.sideCount))
    push(errors, "Segment file sideCount must be a non-negative integer")
  if (data.roleSlots !== undefined) {
    if (!Array.isArray(data.roleSlots)) push(errors, "Segment file roleSlots must be an array")
    else
      data.roleSlots.forEach((slot, i) => {
        if (!isRecord(slot) || !isIndex(slot.side) || !isIndex(slot.slot) || !SEGMENT_TALENT_ROLES.includes(slot.role))
          push(errors, `roleSlots[${i}] needs side, slot and a role of speaker, muscle or interrupter`)
      })
  }
  if (!Array.isArray(data.parts) || data.parts.length === 0)
    push(errors, "Segment file must have a non-empty parts array")
  else data.parts.forEach((part, i) => errors.push(...validateSegmentPart(part, i)))
  if (data.lines !== undefined) {
    if (!Array.isArray(data.lines)) push(errors, "Segment file lines must be an array")
    else data.lines.forEach((entry) => errors.push(...validateLineEntry(entry)))
  }
  if (data.lineFiles !== undefined) {
    if (!Array.isArray(data.lineFiles)) push(errors, "Segment file lineFiles must be an array")
    else
      for (const file of data.lineFiles)
        if (typeof file !== "string" || !LINE_FILE_PATTERN.test(file))
          push(errors, `Unsafe line file reference: ${String(file)}`)
  }
  return errors
}

// Envelope plus top-level shape only. The game's own validator checks rules,
// structure, phases and stats when the file is imported.
export const validateMatchPayload = (data) => {
  const errors = []
  if (!isRecord(data)) return ["Match file must be a JSON object"]
  if (data.format !== "bbmatch") push(errors, "Not a .bbmatch file (bad format marker)")
  if (data.version !== 1) push(errors, "Unsupported match version (expected 1)")
  const type = data.matchType
  if (!isRecord(type)) return [...errors, "Match file must include a matchType object"]
  if (!isNonEmptyString(type.id)) push(errors, "matchType.id is missing")
  if (!isNonEmptyString(type.name)) push(errors, "matchType.name must be a non-empty string")
  if (type.aiBookable !== undefined && type.aiBookable !== false) push(errors, "matchType.aiBookable must be false")
  if (type.source !== undefined && type.source !== "custom") push(errors, "matchType.source must be 'custom'")
  for (const field of ["format", "rules", "decision", "stats"])
    if (!isRecord(type[field])) push(errors, `matchType.${field} must be an object`)
  if (!MATCH_STRUCTURES.includes(type.structure))
    push(errors, `matchType.structure must be one of ${MATCH_STRUCTURES.join(", ")}`)
  if (isRecord(type.rules) && type.rules.weapons !== "none" && type.rules.weapons !== "legal")
    push(errors, "matchType.rules.weapons must be 'none' or 'legal'")
  if (!Array.isArray(type.phases) || type.phases.length === 0 || type.phases.some((phase) => !isRecord(phase)))
    push(errors, "matchType.phases must be a non-empty list of objects")
  if (!Array.isArray(type.gpHooks)) push(errors, "matchType.gpHooks must be an array")
  if (isRecord(type.decision) && type.decision.mode !== "final-phase" && type.decision.mode !== "first-to")
    push(errors, "matchType.decision.mode must be 'final-phase' or 'first-to'")
  if (isRecord(type.format) && !isRecord(type.format.participantsPerSide))
    push(errors, "matchType.format.participantsPerSide must be an object")
  return errors
}

export const validatePayload = (kind, data, raw) => {
  switch (kind) {
    case "theme":
      return validateThemePayload(data)
    case "database":
      return validateDatabasePayload(data, raw)
    case "match":
      return validateMatchPayload(data)
    case "segment":
      return validateSegmentPayload(data)
    case "line":
      return validateLinesPayload(data)
    case "arena":
      return validateArenaPackPayload(data, raw)
    default:
      return [`Unknown resource kind: ${kind}`]
  }
}

export const validateArenaPackPayload = (data, rawText) => {
  const errors = []
  if (rawText.includes("data:image/"))
    push(errors, "Arena pack must not embed images. Host them elsewhere and name the hosts in the README")
  if (!Array.isArray(data)) return ["Arena pack must be a JSON array of arena objects", ...errors]
  if (data.length === 0) push(errors, "Arena pack is empty")
  const ids = new Set()
  data.forEach((entry, index) => {
    if (!isRecord(entry)) {
      push(errors, `Arena at index ${index} must be an object`)
      return
    }
    if (typeof entry.id !== "string" || entry.id.trim().length === 0)
      push(errors, `Arena at index ${index} needs a non-empty id`)
    else if (ids.has(entry.id)) push(errors, `Duplicate arena id "${entry.id}"`)
    else ids.add(entry.id)
    if (typeof entry.name !== "string" || entry.name.trim().length === 0)
      push(errors, `Arena at index ${index} needs a non-empty name`)
    if (entry.lightingProfile !== undefined && !ARENA_LIGHTING.includes(entry.lightingProfile))
      push(errors, `Arena ${entry.id ?? index} has an invalid lightingProfile`)
    if (entry.base !== undefined && !ARENA_BASES.includes(entry.base))
      push(errors, `Arena ${entry.id ?? index} has an invalid base`)
  })
  return errors
}

export const readJson = (filePath) => JSON.parse(readFileSync(filePath, "utf8"))

export const findPreview = (dir) => {
  const matches = readdirSync(dir).filter((name) => {
    const ext = extname(name).toLowerCase()
    const base = name.slice(0, name.length - ext.length).toLowerCase()
    return /^preview[a-z0-9-]*$/.test(base) && IMAGE_EXTS.has(ext)
  })
  return matches.length === 1 ? matches[0] : matches
}

export const validateResourceDir = (dir, kind) => {
  const errors = []
  const slug = basename(dir)
  if (!SLUG_PATTERN.test(slug)) push(errors, `Slug "${slug}" must be lowercase kebab-case`)

  const kindInfo = KINDS[kind]
  if (!kindInfo) return [`Unknown resource kind: ${kind}`]
  const payloadName = `${slug}.${kindInfo.ext}`
  const payloadPath = join(dir, payloadName)
  const readmePath = join(dir, "README.md")
  const metaPath = join(dir, "meta.json")

  let externalPayload = false
  try {
    externalPayload = typeof readJson(metaPath).downloadUrl === "string"
  } catch {}

  let payloadStat
  try {
    payloadStat = statSync(payloadPath)
  } catch {
    if (!externalPayload) push(errors, `Missing payload ${payloadName}`)
  }

  let readme = ""
  try {
    readme = readFileSync(readmePath, "utf8")
    if (readme.trim().length === 0) push(errors, "README.md is empty")
  } catch {
    push(errors, "Missing README.md")
  }

  const preview = findPreview(dir)
  if (Array.isArray(preview)) {
    if (preview.length === 0) push(errors, "Missing preview.png, preview.jpg, or preview.webp")
    else push(errors, "Only one preview image is allowed")
  } else {
    const imagePath = join(dir, preview)
    const imageStat = statSync(imagePath)
    if (imageStat.size > MAX_IMAGE_BYTES)
      push(errors, `Preview image is over ${MAX_IMAGE_BYTES} bytes`)
    if (imageStat.size === 0) push(errors, "Preview image is empty")
  }

  try {
    const meta = readJson(metaPath)
    errors.push(...validateMeta(meta))
  } catch {
    push(errors, "Missing or invalid meta.json")
  }

  if (payloadStat && !externalPayload) {
    const cap = kindInfo.cap
    if (payloadStat.size > cap) push(errors, `${payloadName} is over ${cap} bytes`)
    try {
      const raw = readFileSync(payloadPath, "utf8")
      const data = JSON.parse(raw)
      errors.push(...validatePayload(kind, data, raw))
    } catch {
      push(errors, `${payloadName} is not valid JSON`)
    }
  }

  return errors
}

export const listResourceDirs = (root, folder) => {
  try {
    return readdirSync(join(root, folder), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
      .map((entry) => join(root, folder, entry.name))
  } catch {
    return []
  }
}
