"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { requiredLibFiles } = require("../scripts/verify-win-unpacked");
const { verifyMacBundle } = require("../scripts/verify-mac-bundle");

const desktopRoot = path.resolve(__dirname, "..");

// Minimal asar writer: flat file map, all entries packed.
function buildAsar(files) {
  const header = { files: {} };
  const chunks = [];
  let offset = 0;
  for (const [rel, buf] of Object.entries(files)) {
    const parts = rel.split("/");
    let cursor = header;
    for (const part of parts.slice(0, -1)) {
      cursor.files[part] = cursor.files[part] || { files: {} };
      cursor = cursor.files[part];
    }
    cursor.files[parts[parts.length - 1]] = { size: buf.length, offset: String(offset) };
    chunks.push(buf);
    offset += buf.length;
  }
  const json = Buffer.from(JSON.stringify(header), "utf8");
  const aligned = Math.ceil(json.length / 4) * 4;
  const prefix = Buffer.alloc(16 + aligned);
  prefix.writeUInt32LE(4, 0);
  prefix.writeUInt32LE(8 + aligned, 4);
  prefix.writeUInt32LE(4 + aligned, 8);
  prefix.writeUInt32LE(json.length, 12);
  json.copy(prefix, 16);
  return Buffer.concat([prefix, ...chunks]);
}

function makeFakeApp({ omit = null, omitLib = null } = {}) {
  const appPath = fs.mkdtempSync(path.join(os.tmpdir(), "vb-mac-app-"));
  const resources = path.join(appPath, "Contents", "Resources");
  const bridge = path.join(resources, "bridge");
  fs.mkdirSync(path.join(bridge, "src"), { recursive: true });
  fs.mkdirSync(path.join(bridge, "public"), { recursive: true });
  const bridgeFiles = {
    "bridge/server.js": "module.exports = require('./src');\n",
    "bridge/src/index.js": "module.exports = {};\n",
    "bridge/package.json": "{\"name\":\"voicebridge\"}",
    "bridge/public/index.html": "<!doctype html>",
  };
  for (const [rel, body] of Object.entries(bridgeFiles)) {
    if (rel === omit) continue;
    fs.writeFileSync(path.join(resources, ...rel.split("/")), body);
  }
  const asarFiles = { "main.js": fs.readFileSync(path.join(desktopRoot, "main.js")) };
  for (const rel of requiredLibFiles()) {
    if (rel !== omitLib) asarFiles[rel] = fs.readFileSync(path.join(desktopRoot, ...rel.split("/")));
  }
  fs.writeFileSync(path.join(resources, "app.asar"), buildAsar(asarFiles));
  return appPath;
}

function withApp(opts, fn) {
  const appPath = makeFakeApp(opts);
  try {
    fn(appPath);
  } finally {
    fs.rmSync(appPath, { recursive: true, force: true });
  }
}

test("verifyMacBundle accepts a complete app bundle", () => {
  withApp({}, (appPath) => assert.doesNotThrow(() => verifyMacBundle(appPath)));
});

for (const rel of ["bridge/src/index.js", "bridge/package.json", "bridge/server.js"]) {
  test(`verifyMacBundle fails when ${rel} is missing`, () => {
    withApp({ omit: rel }, (appPath) =>
      assert.throws(() => verifyMacBundle(appPath), new RegExp(rel.replace(/[./]/g, "\\$&")))
    );
  });
}

test("verifyMacBundle fails when a lib module main.js requires is missing from app.asar", () => {
  const [lib] = requiredLibFiles();
  withApp({ omitLib: lib }, (appPath) =>
    assert.throws(() => verifyMacBundle(appPath), /Missing packaged desktop module/)
  );
});
