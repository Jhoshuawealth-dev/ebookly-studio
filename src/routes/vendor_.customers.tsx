import { createFileRoute } from "@tanstack/react-router";
import { ShellPage } from "@/components/site/ShellPage";
import { pageHead } from "@/lib/product";
export const Route = createFileRoute("/vendor_/customers")({ head: () => pageHead("Your customers", "Only legally and operationally permitted customer information will be available.", "/vendor/customers"), component: Page });
function Page() { return <ShellPage path="/vendor/customers"/>; }
