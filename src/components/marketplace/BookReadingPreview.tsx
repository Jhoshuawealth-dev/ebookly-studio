import MarkdownIt from "markdown-it";
import type { Listing } from "@/lib/marketplace";

// Raw HTML is disabled; markdown-it also rejects unsafe link protocols.
const markdown = new MarkdownIt({ html: false, linkify: false, typographer: true });

export function BookReadingPreview({ book }: { book: Listing }) {
  return (
    <section aria-label="Book reading preview" className="mt-8 overflow-hidden rounded-lg border bg-background shadow-page">
      <div className="flex flex-wrap justify-between gap-2 border-b bg-secondary/40 px-6 py-3 text-xs text-muted-foreground">
        <span>READING PREVIEW</span><span>{book.author}</span>
      </div>
      <div className="px-7 py-10 sm:px-12">
        <p className="text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">{book.title}</p>
        {book.previewMarkdown ? <div
          className="mt-8 font-serif text-base leading-8 text-foreground/85 [&_h1]:mb-8 [&_h1]:text-center [&_h1]:text-3xl [&_h2]:mb-5 [&_h2]:mt-10 [&_h2]:text-2xl [&_h3]:mb-3 [&_h3]:mt-8 [&_h3]:text-xl [&_p]:mb-5 [&_ol]:mb-8 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:mb-6 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-2 [&_blockquote]:border-l-2 [&_blockquote]:pl-5 [&_blockquote]:italic [&_hr]:my-10 [&_a]:text-primary [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: markdown.render(book.previewMarkdown) }}
        /> : <p className="mt-8 text-muted-foreground">The author has not supplied a preview yet.</p>}
      </div>
      <p className="border-t px-6 py-4 text-center text-xs leading-5 text-muted-foreground">End of reading preview. Checkout is not available yet.</p>
    </section>
  );
}