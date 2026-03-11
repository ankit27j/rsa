import { QueryClient } from "@tanstack/react-query";

export function createTestQueryClient() {
  // React Query v5 no longer exposes a QueryClientConfig.logger option.
  // We simply disable retries to keep tests deterministic.
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
      },
    },
  });
}
