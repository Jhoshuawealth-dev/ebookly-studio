import { queryOptions } from "@tanstack/react-query";
import { getVendorStore } from "./vendor-store.functions";
export const vendorStoreOptions = (username: string, query = "", category = "") => queryOptions({
  queryKey: ["vendor-store", username, query, category], queryFn: () => getVendorStore({ data: { username, query, category } }), staleTime: 30_000,
});
