"use strict";

// Checks the bridge files and desktop lib/ modules inside a packaged
// voicebridge.app. Shared by the preview DMG build and the release verifier.

const fs = require("node:fs");
const path = require("node:path");
const { requiredLibFiles, verifyAsarArchive } = require("./verify-win-unpacked");

function verifyMacBundle(appPath) {
  const resources = path.join(appPath, "Contents", "Resources");

  for (const rel of ["bridge/server.js", "bridge/src/index.js", "bridge/package.json"]) {
    const full = path.join(resources, ...rel.split("/"));
    if (!fs.existsSync(full)) throw new Error(`Bundled ${rel} is missing: ${full}`);
    if (fs.statSync(full).size === 0) throw new Error(`Bundled ${rel} is empty: ${full}`);
  }

  const publicDir = path.join(resources, "bridge", "public");
  if (!fs.existsSync(publicDir) || fs.readdirSync(publicDir).length === 0) {
    throw new Error(`Bundled bridge public/ assets are missing: ${publicDir}`);
  }

  const asarPath = path.join(resources, "app.asar");
  if (!fs.existsSync(asarPath)) throw new Error(`Missing packaged app archive: ${asarPath}`);
  verifyAsarArchive(asarPath, requiredLibFiles());
}

module.exports = { verifyMacBundle };
