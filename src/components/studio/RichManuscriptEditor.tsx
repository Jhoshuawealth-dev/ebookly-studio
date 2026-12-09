import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import ImageExtension from "@tiptap/extension-image";
import { Bold, Italic, List, ListOrdered, Quote, Undo2, Redo2, ImagePlus, Link as LinkIcon, Heading2, Heading3, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { defaultFormat, readImage } from "@/lib/book-production";
import type { BookFormat } from "@/lib/store";
import type { Project } from "@/lib/store";
import { AISelectionEditor } from "./AISelectionEditor";

export function RichManuscriptEditor({ project, body, format = defaultFormat, onChange, onSnapshot }: { project: Project; body: string; format?: BookFormat; onChange: (body: string) => void; onSnapshot: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null); const onChangeRef = useRef(onChange); onChangeRef.current = onChange;
  const [uploading, setUploading] = useState(false);
  const editor = useEditor({ extensions: [StarterKit.configure({ heading: { levels: [2, 3] } }), Markdown, ImageExtension.configure({ allowBase64: true })],
    content: body, contentType: "markdown", immediatelyRender: false,
    editorProps: { attributes: { class: "manuscript-editor", role: "textbox", "aria-label": "Chapter text", "aria-multiline": "true" } },
    onUpdate: ({ editor }) => onChangeRef.current(editor.getMarkdown()),
  });
  useEffect(() => { if (editor && body !== editor.getMarkdown()) editor.commands.setContent(body, { contentType: "markdown", emitUpdate: false }); }, [body, editor]);
  const [, refresh] = useState(0);
  useEffect(() => { if (!editor) return; const update = () => refresh(n => n + 1); editor.on("transaction", update); return () => { editor.off("transaction", update); }; }, [editor]);
  if (!editor) return <div className="min-h-[430px]" aria-busy="true" />;
  const tools = [
    { label: "Bold", icon: Bold, active: editor.isActive("bold"), run: () => editor.chain().focus().toggleBold().run() },
    { label: "Italic", icon: Italic, active: editor.isActive("italic"), run: () => editor.chain().focus().toggleItalic().run() },
    { label: "Heading", icon: Heading2, active: editor.isActive("heading", { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: "Subheading", icon: Heading3, active: editor.isActive("heading", { level: 3 }), run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: "Bulleted list", icon: List, active: editor.isActive("bulletList"), run: () => editor.chain().focus().toggleBulletList().run() },
    { label: "Numbered list", icon: ListOrdered, active: editor.isActive("orderedList"), run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: "Quotation", icon: Quote, active: editor.isActive("blockquote"), run: () => editor.chain().focus().toggleBlockquote().run() },
  ];
  return <>
    <div className="mb-6 flex flex-wrap gap-1 border-y py-2" role="toolbar" aria-label="Manuscript formatting">
      {tools.map(tool => <Button key={tool.label} variant={tool.active ? "secondary" : "ghost"} size="icon" title={tool.label} aria-label={tool.label} aria-pressed={tool.active} onClick={tool.run}><tool.icon /></Button>)}
      <Button variant="ghost" size="icon" title="Link" aria-label="Add link" onClick={() => { const href = prompt("Link URL (https://)", editor.getAttributes("link")["href"] ?? "https://"); if (href === null) return; if (!href) { editor.chain().focus().unsetLink().run(); return; } try { const url = new URL(href); if (!["http:", "https:"].includes(url.protocol)) throw new Error(); editor.chain().focus().setLink({ href }).run(); } catch { toast.error("Enter a valid http or https link."); } }}><LinkIcon /></Button>
      <Button variant="ghost" size="icon" title="Add image" aria-label="Add manuscript image" disabled={uploading} onClick={() => fileRef.current?.click()}><ImagePlus /></Button>
      <Button variant="ghost" size="icon" title="Undo" aria-label="Undo" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}><Undo2 /></Button>
      <Button variant="ghost" size="icon" title="Redo" aria-label="Redo" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}><Redo2 /></Button>
      <Button variant="ghost" size="icon" title="Save version" aria-label="Save version" onClick={onSnapshot}><Save /></Button>
    </div>
    <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" ref={fileRef} onChange={async e => { const file = e.target.files?.[0]; e.target.value = ""; if (!file) return; setUploading(true); try { const src = await readImage(file); const caption = prompt("Image description / caption", file.name) ?? ""; editor.chain().focus().insertContent([{ type: "image", attrs: { src, alt: caption } }, { type: "paragraph", content: caption ? [{ type: "text", text: caption, marks: [{ type: "italic" }] }] : [] }]).run(); } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save the image. Browser storage may be full."); } finally { setUploading(false); } }} />
    <EditorContent editor={editor} className={`book-font-${format.font} book-size-${format.size} book-leading-${Math.round(format.lineHeight * 10)}`} />
    <AISelectionEditor editor={editor} project={project} onSnapshot={onSnapshot} />
  </>;
}
