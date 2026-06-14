import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { render } from "vitest-browser-react";

export const createTestRenderer = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  const renderWithProvider = (ui: ReactNode) =>
    render(ui, {
      wrapper: ({ children }: { children: ReactNode }) => (
        <MantineProvider>
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        </MantineProvider>
      ),
    });

  return { render: renderWithProvider, queryClient };
};
