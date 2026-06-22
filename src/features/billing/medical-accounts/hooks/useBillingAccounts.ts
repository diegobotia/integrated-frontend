import { useQuery } from "@tanstack/react-query";
import { billingService } from "../service/billing.service";

export function useBillingAccounts({ page = 0, size = 10 }: { page?: number; size?: number } = {}) {
  const query = useQuery({
    queryKey: ["billing-accounts", page, size],
    queryFn: () => billingService.getMedicalAccounts(page, size),
  });

  return {
    accounts: query.data?.content ?? [],
    totalPages: query.data?.totalPages ?? 0,
    totalElements: query.data?.totalElements ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: () => query.refetch(),
  };
}
