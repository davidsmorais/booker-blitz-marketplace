import { readFileSync, writeFileSync } from "node:fs"
import { basename, join, resolve } from "node:path"
import {
  KINDS,
  RAW_ROOT,
  REPO,
  excerpt,
  findPreview,
  githubHeaders,
  listResourceDirs,
  readJson,
  sha256,
  validateResourceDir,
} from "./resource.mjs"

const root = resolve(process.cwd())
const MAX_README = 12_000

const entryFor = (dir, kind) => {
  const problems = validateResourceDir(dir, kind)
  if (problems.length > 0) {
    throw new Error(`${dir}:\n${problems.join("\n")}`)
  }
  const slug = basename(dir)
  const { ext, folder } = KINDS[kind]
  const payloadPath = join(dir, `${slug}.${ext}`)
  const meta = readJson(join(dir, "meta.json"))
  const external = typeof meta.downloadUrl === "string"
  const payload = external ? null : readFileSync(payloadPath)
  const readme = readFileSync(join(dir, "README.md"), "utf8").slice(0, MAX_README)
  const previewName = findPreview(dir)
  return {
    title: meta.title.trim(),
    author: meta.author.trim(),
    slug,
    version: meta.version.trim(),
    releaseDate: meta.releaseDate,
    updateDate: meta.updateDate,
    official: meta.official,
    legacy: meta.legacy,
    featured: meta.featured,
    tags: meta.tags.map((tag) => tag.trim()),
    gameVersion: meta.gameVersion.trim(),
    license: meta.license,
    readme,
    readmeExcerpt: excerpt(readme),
    downloadUrl: external ? meta.downloadUrl : `${RAW_ROOT}/${folder}/${slug}/${slug}.${ext}`,
    imageUrl: `${RAW_ROOT}/${folder}/${slug}/${previewName}`,
    ...(meta.imageSetUrl ? { imageSetUrl: meta.imageSetUrl } : {}),
    ...(meta.imagePackTitle ? { imagePackTitle: meta.imagePackTitle.trim() } : {}),
    ...(Array.isArray(meta.links) && meta.links.length > 0
      ? { links: meta.links.map((link) => ({ label: link.label.trim(), url: link.url.trim() })) }
      : {}),
    ...(payload ? { sha256: sha256(payload), size: payload.length } : {}),
  }
}

const osFor = (name) => {
  const lower = name.toLowerCase()
  if (lower.endsWith(".exe") || lower.endsWith(".msi")) return "windows"
  if (lower.endsWith(".dmg")) return "mac"
  if (lower.endsWith(".appimage")) return "linux"
  return null
}

const datastudioReleaseTag = () => {
  const fromEnv = process.env.DATASTUDIO_RELEASE_TAG?.trim()
  if (fromEnv) return fromEnv
  return null
}

const previousDatastudio = () => {
  try {
    return readJson(join(root, "manifest.json")).datastudio
  } catch {
    return { version: null, date: null, assets: [] }
  }
}

const fetchDatastudio = async () => {
  const response = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`, {
    headers: githubHeaders(),
  })
  if (!response.ok) {
    console.warn(`[manifest] GitHub releases returned ${response.status}; keeping the previous DataStudio block`)
    return previousDatastudio()
  }
  const releases = await response.json()
  const pinnedTag = datastudioReleaseTag()
  const release = pinnedTag
    ? releases.find((item) => item.tag_name === pinnedTag)
    : releases.find((item) => typeof item.tag_name === "string" && item.tag_name.startsWith("datastudio-v"))
  if (!release) return { version: null, date: null, assets: [] }
  const assets = (release.assets ?? [])
    .map((asset) => {
      const os = osFor(asset.name)
      if (!os) return null
      return {
        name: asset.name,
        url: asset.browser_download_url,
        sha256: null,
        size: asset.size ?? 0,
        os,
      }
    })
    .filter(Boolean)
  return {
    version: release.tag_name.replace(/^datastudio-v/, ""),
    date: release.published_at ?? null,
    assets,
  }
}

const entriesFor = (kind) => listResourceDirs(root, KINDS[kind].folder).map((dir) => entryFor(dir, kind))
const themes = entriesFor("theme")
const databases = entriesFor("database")
const matches = entriesFor("match")
const segments = entriesFor("segment")
const lines = entriesFor("line")
const arenas = entriesFor("arena")
const datastudio = await fetchDatastudio()

const manifest = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  themes,
  databases,
  matches,
  segments,
  lines,
  arenas,
  datastudio,
}

writeFileSync(join(root, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`[manifest] ${themes.length} theme(s), ${databases.length} database(s), ${matches.length} match(es), ${segments.length} segment(s), ${lines.length} line set(s), ${arenas.length} arena pack(s), ${datastudio.assets.length} installer(s)`)
