import { queryOptions, useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "./auth";
import { getBillingAccount, getPlanAllowances } from "./billing.functions";

export const planAllowancesOptions = queryOptions({ queryKey: ["plan-allowances"], queryFn: () => getPlanAllowances(), staleTime: 60_000 });
export function useBillingAccount() {
  const user = useCurrentUser();
  return useQuery({ queryKey: ["billing", user?.id ?? "signed-out"], queryFn: () => getBillingAccount(),
    enabled: !!user, staleTime: 15_000, refetchOnWindowFocus: true, retry: false });
}