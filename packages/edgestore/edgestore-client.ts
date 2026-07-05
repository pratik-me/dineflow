import { createEdgeStoreProvider } from "@edgestore/react";

const providerInstance = createEdgeStoreProvider() as any;

export const EdgeStoreProvider = providerInstance.EdgeStoreProvider;
export const useEdgeStore = providerInstance.useEdgeStore;