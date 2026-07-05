import "@edgestore/shared"
import { initEdgeStore } from "@edgestore/server";
import { createEdgeStoreExpressHandler } from "@edgestore/server/adapters/express";
import type { RequestHandler } from "express";

const es = initEdgeStore.create();
const edgeStoreRouter = es.router({
  publicFiles: es.fileBucket().beforeDelete(({ ctx, fileInfo }) => {
    console.log("beforeDelete", ctx, fileInfo);
    return true; // allow delete
  }),
});

const handler: RequestHandler = createEdgeStoreExpressHandler({
  router: edgeStoreRouter,
});

export { handler as edgestoreHandler };