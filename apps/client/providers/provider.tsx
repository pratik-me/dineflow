"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SocketProvider from "../providers/socket-provider";
import { EdgeStoreProvider } from "@repo/edgestore/client";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <SocketProvider>
        <EdgeStoreProvider basePath="http://localhost:5000/edgestore">
          {children}
        </EdgeStoreProvider>
      </SocketProvider>
    </QueryClientProvider>
  );
}
