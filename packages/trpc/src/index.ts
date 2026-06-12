import { appRouter } from "./router";

export * from "./trpc";
export * from "./router";

export type AppRouter = typeof appRouter;