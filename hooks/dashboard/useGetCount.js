import { getCountApi } from "@/api/dashboard.api";
import { QUERY_KEYS } from "@/api/queryKeys";
import { useInfiniteQuery } from "@tanstack/react-query";

export const useGetCount = ({ limit = 10, deleteType = "SD" }) => {
    return useInfiniteQuery({
        queryKey: [...QUERY_KEYS.DASHBOARD.COUNT, limit, deleteType],
        queryFn: async ({ pageParam = 0 }) => {
            const { data } = await getCountApi({ page: pageParam, limit, deleteType });

            return data
        },

        getNextPageParam: (lastPage) => {
            return lastPage.hasMore ? lastPage.nextPage : undefined;
        },

        initialPageParam: 0,
    });
};