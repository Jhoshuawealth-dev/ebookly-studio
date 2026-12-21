import MarkdownIt from "markdown-it";
import type { BookFormat, Chapter, CoverDesign, Project } from "./store";
import { introductoryFragment, isIntroductorySection } from "./ebook-access";

export const defaultFormat: BookFormat = { font: "serif", size: 12, lineHeight: 1.6, pageSize: "A4", numbering: true, contents: true, pageNumbers: true };
export const defaultCover: CoverDesign = { template: "editorial", palette: "violet", font: "serif", genre: "Non-fiction" };
export const markdown = new MarkdownIt({ html: false, breaks: true, linkify: true });
const validateLink = markdown.validateLink.bind(markdown);
markdown.validateLink = url => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(url) || validateLink(url);
export const PREVIEW_WORD_LIMIT = 600;
export function plainText(body: string) { return markdown.render(body).replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim(); }
export function wordCount(body: string) { const text = plainText(body); return text ? text.split(/\s+/).length : 0; }
export function previewProject(project: Project): Project {
  let remaining = PREVIEW_WORD_LIMIT;
  const chapters = project.chapters.flatMap((chapter, index) => {
    if (!isIntroductorySection(chapter.title, index) || !chapter.body.trim() || remaining <= 0) return [];
    const body = introductoryFragment(chapter.body, remaining);
    remaining -= body.match(/\S+/g)?.length ?? 0;
    return [{ ...chapter, body, revisions: [] }];
  });
  return { ...project, chapters };
}
export function moveChapter(chapters: Chapter[], id: string, direction: number) {
  const next = [...chapters]; const index = next.findIndex(c => c.id === id); const a = next[index]; const b = next[index + direction];
  if (!a || !b) return chapters;
  next[index] = b; next[index + direction] = a; return next;
}
export function saveRevision(chapter: Chapter): Chapter {
  const revisions = chapter.revisions ?? [];
  if (revisions[0]?.body === chapter.body && revisions[0]?.title === chapter.title) return chapter;
  return { ...chapter, revisions: [{ id: crypto.randomUUID(), body: chapter.body, title: chapter.title, savedAt: Date.now() }, ...revisions].slice(0, 20) };
}
export function restoreRevision(chapter: Chapter, id: string): Chapter {
  const revision = chapter.revisions?.find(item => item.id === id);
  return revision ? { ...saveRevision(chapter), body: revision.body, title: revision.title } : chapter;
}
export function qualityReport(project: Project) {
  const empty = project.chapters.filter(c => !wordCount(c.body));
  const names = project.chapters.map(c => c.title.trim().toLowerCase());
  const paragraphs = project.chapters.flatMap(c => plainText(c.body).split(/(?<=[.!?])\s+/)).filter(p => p.length > 80);
  const repeats = paragraphs.filter((p, i) => paragraphs.indexOf(p) !== i).length;
  const sentences = plainText(project.chapters.map(c => c.body).join("\n")).split(/[.!?]+/).filter(s => s.trim());
  const average = sentences.length ? Math.round(sentences.reduce((n, s) => n + wordCount(s), 0) / sentences.length) : 0;
  return [
    { id: "metadata", ok: !!project.title.trim() && !!project.author?.trim(), title: "Book identity", detail: project.title.trim() && project.author?.trim() ? "Title and author are present." : "Add a title and author name." },
    { id: "completeness", ok: project.chapters.length > 0 && empty.length === 0, title: "Chapter completeness", detail: empty.length ? `Write the empty chapters: ${empty.map(c => c.title).join(", ")}.` : project.chapters.length ? "Every chapter contains writing." : "Add at least one chapter." },
    { id: "headings", ok: names.every(Boolean) && new Set(names).size === names.length, title: "Chapter consistency", detail: names.every(Boolean) && new Set(names).size === names.length ? "Chapter titles are unique and non-empty." : "Name each chapter and remove duplicate titles." },
    { id: "readability", ok: average > 0 && average <= 25, title: "Sentence length", detail: average ? `Average ${average} words per sentence.${average > 25 ? " Review longer sentences for clarity." : ""}` : "Add prose to assess sentence length." },
    { id: "repetition", ok: repeats === 0, title: "Repeated passages", detail: repeats ? `${repeats} repeated long sentences; review for unnecessary repetition.` : "No exact repeated long sentences found." },
    { id: "references", ok: /https?:\/\//.test(project.chapters.map(c => c.body).join("\n")), title: "Reference review", detail: "Verify facts, dates and sources yourself; automated checks do not establish accuracy." },
    { id: "rights", ok: !!project.copyright?.trim(), title: "Rights statement", detail: project.copyright?.trim() ? "Rights statement present. Check image permissions and source attribution." : "Add a rights statement and verify permissions for images and quotations." },
  ];
}
export function filename(title: string, extension: string) { return `${title.replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-").slice(0, 80) || "eboookly-book"}-preview.${extension}`; }
export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = name;
  document.body.appendChild(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
export async function deliverFile(blob: Blob, name: string) {
  const file = new File([blob], name, { type: blob.type });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; } catch (error) { if (error instanceof DOMException && error.name === "AbortError") return; }
  }
  downloadBlob(blob, name);
}
export async function readImage(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Choose a PNG, JPEG or WebP image.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Choose an image smaller than 5 MB.");
  const bitmap = await createImageBitmap(file); const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas"); canvas.width = bitmap.width * scale; canvas.height = bitmap.height * scale;
  const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Image editing is unavailable.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close(); return canvas.toDataURL("image/jpeg", 0.8);
}
