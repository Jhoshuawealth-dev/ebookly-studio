import { Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import MarkdownIt from "markdown-it";
import { Download, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import { useCurrentUser } from "@/lib/auth";
import { getBookDelivery } from "@/lib/finance.functions";
import { Button } from "@/components/ui/button";
const markdown = new MarkdownIt({html:false,linkify:false});

export function ReaderBook({ listingId }: { listingId: string }) {
  const user = useCurrentUser(); const read = useServerFn(getBookDelivery);
  const query = useQuery({queryKey:["private-book",user?.id,listingId], enabled:!!user, retry:false, staleTime:0,
    queryFn:() => read({data:{listingId}})});
  const download = useMutation({ mutationFn: read, onSuccess: result => { if (result.url) { const anchor = document.createElement("a"); anchor.href = result.url; anchor.rel = "noopener noreferrer"; anchor.download = result.fileName; document.body.appendChild(anchor); anchor.click(); anchor.remove(); } }, onError: e => toast.error(e instanceof Error ? e.message : "Could not prepare download.") });
  return <section className="site-container py-12"><Button asChild variant="outline"><Link to="/library">Back to your library</Link></Button><h1 className="mt-7 text-3xl font-bold">Your complete ebook</h1>
    {!user ? <div className="mt-8 rounded-xl border p-8"><LockKeyhole className="size-7 text-primary"/><p className="mt-4">Sign in to verify your purchase.</p><Button asChild className="mt-5"><Link to="/signin">Reader sign in</Link></Button></div> : query.isPending ? <p role="status" className="mt-8">Verifying book access…</p> : query.isError ? <div role="alert" className="mt-8 rounded-xl border p-8"><LockKeyhole className="size-7 text-primary"/><h2 className="mt-4 text-xl font-semibold">Complete book unavailable</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">A verified purchase is required, and refunds or chargebacks revoke access. The author must also supply the full book.</p><Button variant="outline" className="mt-5" onClick={() => void query.refetch()}>Check access again</Button></div> : <>
      {query.data.hasFile && <Button className="mt-6" disabled={download.isPending} onClick={() => download.mutate({data:{listingId,download:true}})}><Download/>{download.isPending ? "Preparing…" : "Download supplied PDF / EPUB"}</Button>}
      {query.data.manuscript ? <article className="book-reading-page mt-8 rounded-xl border p-7 font-serif leading-8 sm:p-12 [&_h1]:mb-8 [&_h1]:text-3xl [&_h2]:mb-5 [&_h2]:mt-8 [&_h2]:text-2xl [&_p]:mb-5 [&_img]:max-w-full" dangerouslySetInnerHTML={{__html:markdown.render(query.data.manuscript)}}/> : <p className="mt-8 text-sm text-muted-foreground">This edition is supplied as a PDF or EPUB. Download the author's file to read it.</p>}
      <p className="mt-6 text-xs text-muted-foreground">Download access is checked each time. A prepared file link expires after one minute; previously downloaded files cannot be recalled.</p>
    </>}
  </section>;
}