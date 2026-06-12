import { createTRPCProxyClient, httpBatchLink } from "@trpc/client";

import type { AppRouter } from "@repo/trpc";

const trpc = createTRPCProxyClient<AppRouter>({
    links: [
        httpBatchLink({
            url: "http://localhost:3001/trpc",
        }),
    ],
});

async function main() {
    // const response = await trpc.hello.query();
    const todo = await trpc.createTodo.mutate({title: "Master tRPC"});
    console.log("created : ", todo);
    
    const todos = await trpc.getTodos.query();
    console.log("todos :", todos);
}

main();
