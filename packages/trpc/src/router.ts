import { router, publicProcedure } from "./trpc"
import { z } from "zod";


const todos = [
    {
        id : "1",
        title : "learn tRPC"
    }
];

export const appRouter = router({
    // GET /hello in REST
    hello : publicProcedure.query(() => {
        return {
            message : "Hello World",
        }
    }),

    getTodos: publicProcedure.query(() => {
        return todos;
    }),

    createTodo : publicProcedure.input(z.object({title : z.string()})).mutation(({ input }) => {
        const todo = {
            id: crypto.randomUUID(),
            title : input.title,
        }

        todos.push(todo);
        return todo;
    }),
});