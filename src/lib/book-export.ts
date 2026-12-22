import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import JSZip from "jszip";
import { defaultFormat, markdown, previewProject } from "./book-production";
import { renderCover } from "./cover-renderer";
import type { Project } from "./store";
import { authorizeFullExport } from "./billing.functions";

async function exportProject(original: Project, mode: "preview" | "full") {
  if (mode === "preview") return previewProject(original);
  // Every full export checks fresh server evidence, not a client-side plan flag.
  await authorizeFullExport();
  return original;
}

function xml(value: string) { return value.replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c] ?? c); }
function png(canvas: HTMLCanvasElement) { return new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("Could not prepare image.")), "image/png")); }
async function imagePng(src: string) {
  const image = new Image(); image.crossOrigin = "anonymous"; image.src = src; await image.decode();
  const canvas = document.createElement("canvas"); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Images could not be rendered."); ctx.drawImage(image, 0, 0); return new Uint8Array(await (await png(canvas)).arrayBuffer());
}
export async function exportPDF(original: Project, mode: "preview" | "full" = "preview"): Promise<Blob> {
  const project = await exportProject(original, mode); const format = project.format ?? defaultFormat;
  if (!project.chapters.length) throw new Error("Write a chapter before preparing a preview.");
  const pdf = await PDFDocument.create(); pdf.registerFontkit(fontkit); pdf.setTitle(project.title); pdf.setAuthor(project.author ?? ""); pdf.setCreator("Eboookly");
  const family = format.font === "serif" ? "NotoSerif" : "NotoSans";
  const load = async (style: string) => { const response = await fetch(`/fonts/${family}-${style}.ttf`); if (!response.ok) throw new Error("Book fonts could not load. Please try again."); return pdf.embedFont(await response.arrayBuffer(), { subset: true }); };
  const [regular, bold, italic] = await Promise.all([load("Regular"), load("Bold"), load("Italic")]);
  const size: [number, number] = format.pageSize === "A4" ? [595.28, 841.89] : [612, 792];
  const [width, height] = size; const margin = 54; const lineHeight = format.size * format.lineHeight;
  const color = (name: string) => {
    const probe = document.createElement("span"); probe.style.color = `var(--${name})`; document.body.appendChild(probe);
    const values = getComputedStyle(probe).color.match(/[\d.]+/g)?.map(Number); probe.remove();
    return rgb((values?.[0] ?? 0) / 255, (values?.[1] ?? 0) / 255, (values?.[2] ?? 0) / 255);
  };
  const ink = color("book-ink"); const muted = ink;
  const cover = await pdf.embedPng(await (await png(await renderCover(project))).arrayBuffer());
  const coverPage = pdf.addPage(size); const coverWidth = height * 2 / 3; coverPage.drawImage(cover, { x: (width - coverWidth) / 2, y: 0, width: coverWidth, height });
  let page: PDFPage = pdf.addPage(size); let y = height - margin;
  const newPage = () => { page = pdf.addPage(size); y = height - margin; };
  function drawRuns(runs: { text: string; font: PDFFont }[], fontSize = format.size) {
    let x = margin;
    for (const run of runs) {
      for (const part of run.text.split(/(\s+)/)) {
        if (!part) continue;
        let textWidth: number;
        try { textWidth = run.font.widthOfTextAtSize(part, fontSize); } catch { throw new Error("This PDF font does not support some characters. EPUB preserves all writing languages."); }
        if (x + textWidth > width - margin && x > margin) { x = margin; y -= lineHeight; }
        if (y < margin + lineHeight) { newPage(); x = margin; }
        if (textWidth > width - margin * 2) {
          for (const char of part) { const cw = run.font.widthOfTextAtSize(char, fontSize); if (x + cw > width - margin) { x = margin; y -= lineHeight; } if (y < margin + lineHeight) { newPage(); x = margin; } page.drawText(char, { x, y, size: fontSize, font: run.font, color: ink }); x += cw; }
        } else { if (x > margin || part.trim()) { page.drawText(part, { x, y, size: fontSize, font: run.font, color: ink }); x += textWidth; } }
      }
    }
    y -= lineHeight * 1.5;
  }
  drawRuns([{ text: project.title, font: bold }], 24); drawRuns([{ text: project.subtitle, font: regular }]); drawRuns([{ text: project.author ?? "", font: regular }]);
  drawRuns([{ text: project.copyright ?? "", font: regular }]); if (mode === "preview") drawRuns([{ text: "PREVIEW — Introduction/About the Book, up to 600 words combined. Not the complete ebook.", font: italic }]);
  if (format.contents) { drawRuns([{ text: "Contents", font: bold }], 18); project.chapters.forEach((c, index) => drawRuns([{ text: `${format.numbering ? `${index + 1}. ` : ""}${c.title}`, font: regular }])); }
  function runs(node: Node, font: PDFFont = regular): { text: string; font: PDFFont }[] {
    if (node.nodeType === Node.TEXT_NODE) return [{ text: node.textContent ?? "", font }];
    if (!(node instanceof Element)) return [];
    if (node.tagName === "BR") return [{ text: " ", font }];
    const next = ["STRONG", "B"].includes(node.tagName) ? bold : ["EM", "I"].includes(node.tagName) ? italic : font;
    return Array.from(node.childNodes).flatMap(child => runs(child, next));
  }
  async function block(element: Element) {
    if (["UL", "OL"].includes(element.tagName)) { let index = 0; for (const item of Array.from(element.children)) { index++; drawRuns([{ text: element.tagName === "OL" ? `${index}. ` : "• ", font: regular }, ...runs(item)]); } return; }
    const images = Array.from(element.querySelectorAll("img"));
    if (element.tagName === "IMG") images.unshift(element as HTMLImageElement);
    if (images.length) {
      for (const image of images) { const embedded = await pdf.embedPng(await imagePng(image.getAttribute("src") ?? "")); const factor = Math.min((width - margin * 2) / embedded.width, 300 / embedded.height); const h = embedded.height * factor; if (y - h < margin + lineHeight * 2) newPage(); page.drawImage(embedded, { x: margin, y: y - h, width: embedded.width * factor, height: h }); y -= h + lineHeight; if (image.alt) drawRuns([{ text: image.alt, font: italic }]); }
    }
    if (element.textContent?.trim()) { const fontSize = /^H[1-6]$/.test(element.tagName) ? 18 : format.size; drawRuns(runs(element, fontSize === 18 ? bold : regular), fontSize); }
  }
  for (const [index, chapter] of project.chapters.entries()) {
    newPage(); drawRuns([{ text: `${format.numbering ? `${index + 1}. ` : ""}${chapter.title}`, font: bold }], 22);
    const container = document.createElement("div"); container.innerHTML = markdown.render(chapter.body);
    for (const element of Array.from(container.children)) await block(element);
  }
  pdf.getPages().forEach((p, index) => { if (index === 0) return; if (mode === "preview") p.drawText("Eboookly · Preview", { x: margin, y: 28, size: 9, font: regular, color: muted }); if (format.pageNumbers) p.drawText(String(index), { x: width - margin - 20, y: 28, size: 9, font: regular, color: muted }); });
  return new Blob([new Uint8Array(await pdf.save())], { type: "application/pdf" });
}
export async function exportEPUB(original: Project, mode: "preview" | "full" = "preview"): Promise<Blob> {
  const project = await exportProject(original, mode); const format = project.format ?? defaultFormat;
  if (!project.chapters.length) throw new Error("Write a chapter before preparing a preview.");
  const zip = new JSZip(); zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
  zip.file("META-INF/container.xml", '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
  zip.file("OEBPS/cover.png", await png(await renderCover(project)));
  const lang = project.language && /^[a-z]{2}(-[A-Z]{2})?$/.test(project.language) ? project.language : "en";
  const document = (title: string, content: string) => `<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${lang}" xml:lang="${lang}"><head><title>${xml(title)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head><body>${content}</body></html>`;
  zip.file("OEBPS/style.css", `body{font-family:${format.font === "serif" ? "Georgia,serif" : "Arial,sans-serif"};font-size:${format.size}pt;line-height:${format.lineHeight};margin:5%;}h1,h2,h3{line-height:1.25;}img{max-width:100%;height:auto;}blockquote{border-left:2px solid currentColor;padding-left:1em;} .caption{font-style:italic;} .preview{border-top:1px solid currentColor;padding-top:1em;}`);
  zip.file("OEBPS/cover.xhtml", document(project.title, `<img src="cover.png" alt="${xml(project.title)} cover"/>`));
  zip.file("OEBPS/title.xhtml", document(project.title, `<h1>${xml(project.title)}</h1><p>${xml(project.subtitle)}</p><p>${xml(project.author ?? "")}</p><p>${xml(project.copyright ?? "")}</p>${mode === "preview" ? '<p class="preview">PREVIEW — Introduction/About the Book, up to 600 words combined. Not the complete ebook.</p>' : ""}`));
  let images = 0; let imageManifest = "";
  const items: { id: string; title: string; file: string }[] = [];
  for (const [index, chapter] of project.chapters.entries()) {
    let html = markdown.render(chapter.body);
    const sources = Array.from(html.matchAll(/<img[^>]*src="([^"]+)"[^>]*>/g));
    for (const match of sources) { const src = match[1]; if (!src) continue; images++; const path = `image-${images}.png`; zip.file(`OEBPS/${path}`, await imagePng(src)); imageManifest += `<item id="image-${images}" href="${path}" media-type="image/png"/>`; html = html.replace(src, path); }
    html = html.replace(/<br\s*>/g, "<br/>").replace(/<hr\s*>/g, "<hr/>").replace(/<img([^>]*?)>/g, "<img$1/>");
    const title = `${format.numbering ? `${index + 1}. ` : ""}${chapter.title}`; const file = `chapter-${index + 1}.xhtml`; const id = `chapter-${index + 1}`;
    items.push({ id, title, file }); zip.file(`OEBPS/${file}`, document(title, `<h1>${xml(title)}</h1>${html}`));
  }
  zip.file("OEBPS/nav.xhtml", document("Contents", `<nav epub:type="toc"><h1>Contents</h1><ol><li><a href="title.xhtml">Book information</a></li>${items.map(item => `<li><a href="${item.file}">${xml(item.title)}</a></li>`).join("")}</ol></nav>`));
  const modified = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  zip.file("OEBPS/package.opf", `<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="book-id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="book-id">urn:uuid:${xml(project.id)}</dc:identifier><dc:title>${xml(project.title)}${mode === "preview" ? " — Preview" : ""}</dc:title><dc:creator>${xml(project.author ?? "")}</dc:creator><dc:language>${lang}</dc:language><meta property="dcterms:modified">${modified}</meta></metadata><manifest><item id="cover-image" href="cover.png" media-type="image/png" properties="cover-image"/><item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/><item id="title" href="title.xhtml" media-type="application/xhtml+xml"/><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="css" href="style.css" media-type="text/css"/>${items.map(item => `<item id="${item.id}" href="${item.file}" media-type="application/xhtml+xml"/>`).join("")}${imageManifest}</manifest><spine><itemref idref="cover"/><itemref idref="title"/>${format.contents ? '<itemref idref="nav"/>' : ""}${items.map(item => `<itemref idref="${item.id}"/>`).join("")}</spine></package>`);
  return zip.generateAsync({ type: "blob", mimeType: "application/epub+zip", compression: "DEFLATE" });
}
