// HTMLをPNGにする。使い方: node shoot.mjs in.html out.png [幅] [高さ]
import puppeteer from "puppeteer"; import path from "node:path"; import { pathToFileURL } from "node:url";
const [, , i, o, w = 1280, h = 720] = process.argv;
const b = await puppeteer.launch({ headless: true }); const p = await b.newPage();
await p.setViewport({ width: +w, height: +h, deviceScaleFactor: 1 });
await p.goto(pathToFileURL(path.resolve(i)).href, { waitUntil: "networkidle0" });
await p.evaluate(async () => { await document.fonts?.ready; });
await p.screenshot({ path: path.resolve(o), fullPage: true }); await b.close();
