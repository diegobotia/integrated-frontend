import { useQuery } from "@tanstack/react-query";
import { billingService } from "../service/billing.service";

export function useBillingAccounts() {
  const query = useQuery({
    queryKey: ["billing-accounts"],
    queryFn: () => billingService.getMedicalAccounts(),
  });

  return {
    accounts: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: () => query.refetch(),
  };
}
