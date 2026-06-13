"use client";

import { useState } from "react";
import { trpc } from "@/trpc/client";

export default function Home() {
  const [title, setTitle] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const utils = trpc.useUtils();

  const { data: todos, isLoading, error } =
    trpc.getTodos.useQuery();

  const createTodo = trpc.createTodo.useMutation({
    onSuccess: async () => {
      setTitle("");
      await utils.getTodos.invalidate();
    },
  });

  const updateTodo = trpc.updateTodo.useMutation({
    onSuccess: async () => {
      setEditingId(null);
      setEditTitle("");
      await utils.getTodos.invalidate();
    },
  });

  const toggleTodo = trpc.toggleTodo.useMutation({
    onSuccess: async () => {
      await utils.getTodos.invalidate();
    },
  });

  const deleteTodo = trpc.deleteTodo.useMutation({
    onSuccess: async () => {
      await utils.getTodos.invalidate();
    },
  });

  if (isLoading) {
    return (
      <div className="p-10 text-xl">
        Loading todos...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10 text-red-500">
        Error: {error.message}
      </div>
    );
  }

  return (
    <main className="max-w-3xl mx-auto p-10">
      <h1 className="text-4xl font-bold mb-8">
        tRPC CRUD Todo App
      </h1>

      {/* Create Todo */}
      <div className="flex gap-3 mb-8">
        <input
          type="text"
          placeholder="Enter todo..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border px-3 py-2 flex-1 rounded"
        />

        <button
          onClick={() => {
            if (title.trim().length < 3) return;

            createTodo.mutate({
              title,
            });
          }}
          className="border px-4 py-2 rounded"
        >
          Add Todo
        </button>
      </div>

      {/* Todo List */}
      <div className="space-y-3">
        {todos?.map((todo) => (
          <div
            key={todo.id}
            className="border rounded p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3 flex-1">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() =>
                  toggleTodo.mutate({
                    id: todo.id,
                  })
                }
              />

              {editingId === todo.id ? (
                <input
                  value={editTitle}
                  onChange={(e) =>
                    setEditTitle(e.target.value)
                  }
                  className="border px-2 py-1 flex-1 rounded"
                />
              ) : (
                <span
                  className={
                    todo.completed
                      ? "line-through text-gray-500"
                      : ""
                  }
                >
                  {todo.title}
                </span>
              )}
            </div>

            <div className="flex gap-2 ml-4">
              {editingId === todo.id ? (
                <>
                  <button
                    onClick={() => {
                      if (
                        editTitle.trim().length < 3
                      )
                        return;

                      updateTodo.mutate({
                        id: todo.id,
                        title: editTitle,
                      });
                    }}
                    className="border px-3 py-1 rounded"
                  >
                    Save
                  </button>

                  <button
                    onClick={() => {
                      setEditingId(null);
                      setEditTitle("");
                    }}
                    className="border px-3 py-1 rounded"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setEditingId(todo.id);
                    setEditTitle(todo.title);
                  }}
                  className="border px-3 py-1 rounded"
                >
                  Edit
                </button>
              )}

              <button
                onClick={() =>
                  deleteTodo.mutate({
                    id: todo.id,
                  })
                }
                className="border px-3 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}