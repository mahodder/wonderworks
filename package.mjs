import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const read = (f) => fs.readFileSync("dist/" + f, "utf8");
const mime = {
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};
const inlineCss = (url) => {
  const dir = path.posix.dirname(url);
  const css = read(url).replace(
    /url\((['"]?)(?!data:|#)([^)'"]+)\1\)/g,
    (_, quote, asset) => {
      const type = mime[path.posix.extname(asset)];
      if (!type) throw Error("Unsupported CSS asset: " + asset);
      const file = "dist/" + path.posix.join(dir, asset);
      return `url(${quote}data:${type};base64,${fs.readFileSync(file).toString("base64")}${quote})`;
    },
  );
  if (/url\(\s*['"]?(?!data:|#)/.test(css))
    throw Error("Uninlined CSS asset in WonderWorks.html");
  return "<style>" + css + "</style>";
};
const html = read("index.html");
const notices = [
  "matter-js",
  "lucide",
  "@fontsource/fredoka",
  "@fontsource/nunito",
]
  .map(
    (n) => n + "\n" + fs.readFileSync("node_modules/" + n + "/LICENSE", "utf8"),
  )
  .join("\n");
fs.writeFileSync("dist/Credits.txt", notices);
const standalone = html
  .replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>/g, "")
  .replace(/<link rel="stylesheet"[^>]+href="([^"]+)">/g, (_, url) =>
    inlineCss(url),
  )
  .replace(
    /<script [^>]+src="([^"]+)"><\/script>/,
    (_, url) =>
      '<script type="module">' +
      read(url).replaceAll("</script", "<\\/script") +
      "</script>",
  );
fs.writeFileSync(
  "WonderWorks.html",
  standalone + "<!--" + notices.replaceAll("--", "—") + "-->",
);
const hash = createHash("sha256").update(standalone).digest("hex").slice(0, 14);
const files = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./192.png",
  "./512.png",
  ...fs
    .readdirSync("dist/assets")
    .sort()
    .map((x) => "./assets/" + x),
];
fs.writeFileSync(
  "dist/sw.js",
  `
const prefix='ww:'+self.registration.scope+':',name=prefix+'${hash}'
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(${JSON.stringify(files)})))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>e.respondWith(caches.open(name).then(c=>c.match(e.request,{ignoreSearch:true,ignoreVary:true})).then(r=>r||fetch(e.request)))
`,
);
for (const [archive, cwd, files] of [
  ["web", "dist", ["."]],
  [
    "source",
    ".",
    [
      "src",
      "docs",
      "public",
      "tests",
      "package.json",
      "package-lock.json",
      "package.mjs",
      "navigate.mjs",
      "vite.config.js",
      "tsconfig.json",
      "tsconfig.tests.json",
      "index.html",
      "AGENTS.md",
      "QA.md",
      "README.md",
      "WonderWorks-Bounce-and-press.json",
    ],
  ],
]) {
  const zip = process.cwd() + "/WonderWorks-" + archive + ".zip";
  if (fs.existsSync(zip)) fs.unlinkSync(zip);
  execFileSync("zip", ["-qr", zip, ...files], { cwd });
}
