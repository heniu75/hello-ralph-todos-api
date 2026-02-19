import { Router, Request, Response } from "express";
import { z } from "zod";
import {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
} from "../models/todo";
import { validate } from "../middleware/validate";

const router = Router();

const createTodoSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  completed: z.boolean().optional().default(false),
});

const updateTodoSchema = z
  .object({
    title: z.string().min(1).max(255).optional(),
    completed: z.boolean().optional(),
  })
  .refine((data) => data.title !== undefined || data.completed !== undefined, {
    message: "At least one field (title or completed) is required",
  });

router.get("/", (_req: Request, res: Response) => {
  res.json(getAllTodos());
});

router.get("/:id", (req: Request, res: Response) => {
  const todo = getTodoById(req.params.id);
  if (!todo) {
    res.status(404).json({ error: "Todo not found" });
    return;
  }
  res.json(todo);
});

router.post("/", validate(createTodoSchema), (req: Request, res: Response) => {
  const { title, completed } = req.body;
  const todo = createTodo(title, completed);
  res.status(201).json(todo);
});

router.put(
  "/:id",
  validate(updateTodoSchema),
  (req: Request, res: Response) => {
    const todo = updateTodo(req.params.id, req.body);
    if (!todo) {
      res.status(404).json({ error: "Todo not found" });
      return;
    }
    res.json(todo);
  }
);

router.delete("/:id", (req: Request, res: Response) => {
  const deleted = deleteTodo(req.params.id);
  if (!deleted) {
    res.status(404).json({ error: "Todo not found" });
    return;
  }
  res.status(204).send();
});

export default router;
