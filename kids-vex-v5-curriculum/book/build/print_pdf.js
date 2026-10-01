// Print an HTML file to PDF with headless Chrome (puppeteer).
// Usage: node print_pdf.js <in.html> <out.pdf> <cover|body> <title>
const path = require("path");
const { execSync } = require("child_process");

function loadPuppeteer() {
  try { return require("puppeteer"); } catch (e) {}
  // fall back to the copy that ships with @mermaid-js/mermaid-cli (npx cache)
  const npx = path.join(require("os").homedir(), ".npm", "_npx");
  const hit = execSync(`find "${npx}" -maxdepth 3 -type d -name puppeteer -path "*node_modules/puppeteer" | head -1`).toString().trim();
  if (!hit) throw new Error("puppeteer not found: run `npx -y -p @mermaid-js/mermaid-cli mmdc --version` once");
  return require(hit);
}

(async () => {
  const [inHtml, outPdf, mode, title] = process.argv.slice(2);
  const puppeteer = loadPuppeteer();
  const browser = await puppeteer.launch({ headless: true, args: ["--allow-file-access-from-files"] });
  const page = await browser.newPage();
  await page.goto("file://" + path.resolve(inHtml), { waitUntil: "networkidle0", timeout: 180000 });
  await page.evaluate(async () => { await document.fonts.ready; });
  const opts = { path: outPdf, format: "Letter", printBackground: true, preferCSSPageSize: false };
  if (mode === "cover") {
    Object.assign(opts, { margin: { top: 0, bottom: 0, left: 0, right: 0 }, displayHeaderFooter: false });
  } else {
    Object.assign(opts, {
      margin: { top: "0.6in", bottom: "0.75in", left: "0.7in", right: "0.7in" },
      displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate: `<div style="width:100%;font-family:Avenir Next,Helvetica,sans-serif;font-size:8.5px;color:#78909c;
        padding:0 0.7in;display:flex;justify-content:space-between;">
        <span>${title}</span><span style="font-weight:700;color:#37474f"><span class="pageNumber"></span></span></div>`,
    });
  }
  await page.pdf(opts);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
