const fs = require("fs");
const path = require("path");
const root = "C:/Users/cameron/cameronewheel-preview";
const pages = [
  "index.html",
  "results/index.html",
  "events/index.html",
  "garage/index.html",
  "gear/index.html",
  "watch/index.html",
  "sponsors/index.html",
  "links/index.html",
  "404.html",
];
function block(html, re) {
  const m = html.match(re);
  return m ? m[0].replace(/\saria-current="page"/g, "").replace(/\sis-here/g, "") : "";
}
const ref = fs.readFileSync(path.join(root, "index.html"), "utf8");
const refHeader = block(ref, /<header class="site-header">[\s\S]*?<\/header>/);
const refMenu = block(ref, /<div class="site-menu"[\s\S]*?<\/div>/);
const refFooter = block(ref, /<footer class="site-footer">[\s\S]*?<\/footer>/);
let ok = true;
for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  const header = block(html, /<header class="site-header">[\s\S]*?<\/header>/);
  const menu = block(html, /<div class="site-menu"[\s\S]*?<\/div>/);
  const footer = block(html, /<footer class="site-footer">[\s\S]*?<\/footer>/);
  const same = header === refHeader && menu === refMenu && footer === refFooter;
  if (!same) ok = false;
  console.log((same ? "ok  " : "DIFF") + " " + page);
  if (html.includes('href="/contact"')) {
    ok = false;
    console.log("  still links to Contact");
  }
}
process.exit(ok ? 0 : 1);
