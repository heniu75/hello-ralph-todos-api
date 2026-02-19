export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

const todos: Map<string, Todo> = new Map();

export function getAllTodos(): Todo[] {
  return Array.from(todos.values());
}

export function getTodoById(id: string): Todo | undefined {
  return todos.get(id);
}

export function createTodo(title: string, completed: boolean = false): Todo {
  const now = new Date().toISOString();
  const todo: Todo = {
    id: crypto.randomUUID(),
    title,
    completed,
    createdAt: now,
    updatedAt: now,
  };
  todos.set(todo.id, todo);
  return todo;
}

export function updateTodo(
  id: string,
  updates: { title?: string; completed?: boolean }
): Todo | undefined {
  const todo = todos.get(id);
  if (!todo) return undefined;

  const updated: Todo = {
    ...todo,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  todos.set(id, updated);
  return updated;
}

export function deleteTodo(id: string): boolean {
  return todos.delete(id);
}

export function clearTodos(): void {
  todos.clear();
}
