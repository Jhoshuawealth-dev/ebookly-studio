import { defaultCover } from "./book-production";
import type { Project } from "./store";

function token(name: string) {
  const probe = document.createElement("span"); probe.style.color = `var(--${name})`; document.body.appendChild(probe);
  const value = getComputedStyle(probe).color; probe.remove(); return value;
}
export async function renderCover(project: Project): Promise<HTMLCanvasElement> {
  await document.fonts.ready;
  const cover = project.cover ?? defaultCover;
  const canvas = document.createElement("canvas"); canvas.width = 800; canvas.height = 1200;
  const context = canvas.getContext("2d"); if (!context) throw new Error("Cover preview is unavailable.");
  const ctx: CanvasRenderingContext2D = context;
  const bg = token(`cover-${cover.palette}`); const fg = token("book-paper"); const ink = token("book-ink");
  ctx.fillStyle = cover.template === "minimal" ? fg : bg; ctx.fillRect(0, 0, 800, 1200);
  if (cover.image && cover.template === "photo") {
    const image = new Image(); image.src = cover.image; await image.decode();
    const scale = Math.max(800 / image.width, 720 / image.height);
    ctx.drawImage(image, (800 - image.width * scale) / 2, (720 - image.height * scale) / 2, image.width * scale, image.height * scale);
    ctx.fillStyle = bg; ctx.fillRect(0, 720, 800, 480);
  }
  const family = cover.font === "serif" ? "Georgia, serif" : '"DM Sans", sans-serif';
  ctx.fillStyle = cover.template === "minimal" ? ink : fg;
  ctx.font = '24px "DM Sans", sans-serif'; ctx.fillText(cover.genre.toUpperCase().slice(0, 45), 64, cover.template === "photo" && cover.image ? 780 : 90);
  function lines(text: string, size: number, maxWidth: number) {
    ctx.font = `600 ${size}px ${family}`; const result: string[] = []; let line = "";
    for (const word of text.split(/\s+/)) {
      if (ctx.measureText(word).width > maxWidth) {
        if (line) { result.push(line); line = ""; }
        let fragment = "";
        for (const char of word) { if (ctx.measureText(fragment + char).width > maxWidth && fragment) { result.push(fragment); fragment = char; } else fragment += char; }
        line = fragment;
      } else if (ctx.measureText(`${line} ${word}`).width > maxWidth && line) { result.push(line); line = word; } else line = line ? `${line} ${word}` : word;
    }
    if (line) result.push(line); return result;
  }
  let size = cover.template === "photo" && cover.image ? 54 : 80;
  let title = lines(project.title || "Untitled", size, 672);
  const maxHeight = cover.template === "photo" && cover.image ? 175 : 540;
  while (title.length * size * 1.15 > maxHeight && size > 18) { size -= 2; title = lines(project.title || "Untitled", size, 672); }
  const top = cover.template === "photo" && cover.image ? 860 : 320;
  ctx.font = `600 ${size}px ${family}`; title.forEach((line, i) => ctx.fillText(line, 64, top + i * size * 1.15));
  const subtitleTop = Math.min(1030, top + title.length * size * 1.15 + 32);
  const subtitle = lines(project.subtitle, 27, 672).slice(0, 2); ctx.font = `27px ${family}`;
  subtitle.forEach((line, i) => ctx.fillText(line, 64, subtitleTop + i * 36));
  ctx.fillStyle = cover.template === "minimal" ? bg : fg; ctx.fillRect(64, 1080, 120, 3);
  ctx.font = '28px "DM Sans", sans-serif'; let author = project.author || "Author name";
  while (ctx.measureText(author).width > 672 && author.length) author = author.slice(0, -1);
  ctx.fillText(author, 64, 1140);
  if (cover.template === "editorial") { ctx.globalAlpha = 0.2; ctx.strokeStyle = fg; ctx.lineWidth = 2; ctx.strokeRect(34, 34, 732, 1132); ctx.globalAlpha = 1; }
  return canvas;
}
export async function coverBlob(project: Project) { const canvas = await renderCover(project); return new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Could not prepare cover.")), "image/png")); }
