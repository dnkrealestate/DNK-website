const fs = require("fs");
const path = require("path");

// Google Fonts occasionally serves extensionless /l/font?kit=... URLs that
// crash Next.js 15's google/loader.js when it assumes a .woff2/.ttf suffix.
// Safely extract the extension before query/hash or fall back to woff2 (what
// the loader's Chrome user-agent requests).
const loaderPath = path.join(
  __dirname,
  "..",
  "node_modules",
  "next",
  "dist",
  "compiled",
  "@next",
  "font",
  "dist",
  "google",
  "loader.js"
);

if (!fs.existsSync(loaderPath)) {
  process.exit(0);
}

const source = fs.readFileSync(loaderPath, "utf8");
const target = "const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];";
const replacement =
  "const ext = (/\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl.split(/[?#]/, 1)[0]) || [])[1] || 'woff2';";

if (source.includes(target)) {
  fs.writeFileSync(loaderPath, source.replace(target, replacement), "utf8");
  console.log("Patched @next/font google/loader.js for extensionless Google Font URLs.");
}
