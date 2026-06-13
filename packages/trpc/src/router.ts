import { router, publicProcedure } from "./trpc"
import { z } from "zod";

interface todoType {
    id : string;
    title : string;
    completed : boolean;
}

const todos: todoType[] = [];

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

    createTodo : publicProcedure.input(z.object({title : z.string().min(3)})).mutation(({ input }) => {
        const todo = {
            id: crypto.randomUUID(),
            title : input.title,
            completed: false,
        }

        todos.push(todo);
        return todo;
    }),

    toggleTodo : publicProcedure.input(z.object({ id : z.string()})).mutation(({ input }) => {
        const todo = todos.find((t) => t.id === input.id);

        if(!todo) {
            throw new Error("Todo not found");
        }

        todo.completed = !todo.completed;
        return todo;
    }),

    updateTodo : publicProcedure.input(z.object({id : z.string(), title : z.string().min(3)})).mutation(({ input }) => {
        const todo = todos.find((t) => t.id === input.id);

        if(!todo) {
            throw new Error("Todo not found");
        }

        todo.title = input.title;
        return todo;
    }),

    deleteTodo : publicProcedure.input(z.object({id : z.string()})).mutation(({ input }) => {
        const todoIndex = todos.findIndex((t) => t.id === input.id);

        if(todoIndex === -1) {
            throw new Error("Todo not found");
        }

        todos.splice(todoIndex,1); // splice that one todo item

        return {
            success : true
        };
    }),
});