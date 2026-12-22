import { createFileRoute } from "@tanstack/react-router";
import { ReaderOrders } from "@/components/finance/ReaderOrders";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/library_/orders")({head:() => pageHead("Orders & receipts","Your verified Eboookly ebook purchases and receipts.","/library/orders"),component:ReaderOrders});