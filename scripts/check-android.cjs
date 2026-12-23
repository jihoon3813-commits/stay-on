const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..");
const mode = process.argv.includes("--prod") ? "production" : "development";

const read = (rel) =>
  fs.readFileSync(path.join(root, rel), "utf8").replace(/^\uFEFF/, "");

// 1. Capacitor & Gradle Package ID Check
const config = JSON.parse(read("capacitor.config.json"));
assert.equal(config.appId, "com.dreamstay.stayonlounge", "appId mismatch");
assert(!config.server?.url, "Do not override packaged webDir with a remote server.url");

const gradlePath = path.join(root, "android/app/build.gradle");
if (!fs.existsSync(gradlePath)) {
  console.log("[SKIP] android/ directory is not initialized yet.");
  process.exit(0);
}
const gradle = read("android/app/build.gradle");
assert(gradle.includes(`applicationId "${config.appId}"`), "Gradle applicationId mismatch");

// 2. Firebase google-services.json Check
const gsPath = path.join(root, "android/app/google-services.json");
assert(fs.existsSync(gsPath), "Missing android/app/google-services.json");
const gs = JSON.parse(read("android/app/google-services.json"));
assert(!gs.private_key && !gs.type, "Only Android client google-services.json is allowed");
const clientEntry = (gs.client || []).find(
  (c) => c.client_info?.android_client_info?.package_name === config.appId
);
assert(clientEntry, `Firebase client entry for ${config.appId} not found`);
assert(clientEntry.api_key?.some((k) => k.current_key), "Firebase API key missing");

// 3. Icons & Splash Resources Check
const requiredRes = [
  "android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png",
  "android/app/src/main/res/drawable/splash.png",
];
for (const rel of requiredRes) {
  assert(fs.existsSync(path.join(root, rel)), `Missing Android asset: ${rel}`);
}

// 4. Built dist/ Secret Leak Check
const distDir = path.join(root, "dist");
if (fs.existsSync(distDir)) {
  const files = fs.readdirSync(distDir, { recursive: true });
  for (const rel of files) {
    if (!/\.(html|js)$/.test(rel)) continue;
    const text = fs.readFileSync(path.join(distDir, rel), "utf8");
    assert(!text.includes("PRIVATE KEY"), `Sensitive key leaked in ${rel}`);
  }
}

console.log(
  `[OK] STAY-ON LOUNGE Android check passed (mode=${mode}, appId=${config.appId}, firebase=${gs.project_info?.project_id})`
);
