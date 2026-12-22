import { Link } from "@tanstack/react-router";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Receipt } from "lucide-react";
import { useCurrentUser } from "@/lib/auth";
import { getReaderOrders } from "@/lib/finance.functions";
import { formatFinancialMoney } from "@/lib/finance";
import { Button } from "@/components/ui/button";

export function ReaderOrders() {
  const user = useCurrentUser(); const read = useServerFn(getReaderOrders);
  const query = useInfiniteQuery({ queryKey: ["reader-orders",user?.id], enabled: !!user, initialPageParam: 0,
    queryFn: ({pageParam}) => read({data:{offset:pageParam}}), getNextPageParam: page => page.nextOffset ?? undefined });
  return <section className="site-container py-14"><p className="eyebrow">Your reading account</p><h1 className="mt-3 text-4xl font-bold">Orders & receipts</h1><p className="mt-4 text-sm leading-6 text-muted-foreground">Real purchases, their payment status and receipts. No purchases are recorded while payments are unconnected.</p><Button asChild variant="outline" className="mt-6"><Link to="/library">Back to your library</Link></Button>
    {!user ? <Button asChild className="ml-3 mt-6"><Link to="/signin">Reader sign in</Link></Button> : query.isPending ? <p role="status" className="mt-8">Loading orders…</p> : query.isError ? <div role="alert" className="mt-8"><p>Could not load your orders.</p><Button variant="outline" className="mt-4" onClick={() => void query.refetch()}>Try again</Button></div> : <><ul className="mt-8 divide-y">{query.data.pages.flatMap(page => page.orders).map(order => <li key={order.id} className="grid gap-4 py-6 sm:grid-cols-[minmax(0,1fr)_auto]"><div><h2 className="font-semibold">Order {order.id.slice(0,8)} · {order.status}</h2><p className="mt-2 text-xs text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</p><p className="mt-3 text-sm">Books {formatFinancialMoney(order.subtotal_cents,order.currency)} · Tax {formatFinancialMoney(order.tax_cents,order.currency)} · Total {formatFinancialMoney(order.total_cents,order.currency)}</p></div>{order.receipt_url && <Button asChild variant="outline" size="sm"><a href={order.receipt_url} target="_blank" rel="noopener noreferrer"><Receipt/>View receipt</a></Button>}</li>)}</ul>{!query.data.pages.some(page => page.orders.length) && <div className="mt-8 rounded-xl border p-8"><Receipt className="size-7 text-primary"/><h2 className="mt-4 text-xl font-semibold">No orders yet</h2><p className="mt-3 text-sm text-muted-foreground">After supported payments are connected, verified purchases and receipts will appear here.</p></div>}{query.hasNextPage && <Button className="mt-6" variant="outline" disabled={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>Load older orders</Button>}</>}
  </section>;
}