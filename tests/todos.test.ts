/// <reference types="bun-types" />
import { describe, it, expect, beforeEach } from "bun:test";
import request from "supertest";
import app from "../src/app";
import { clearTodos } from "../src/models/todo";

describe("Todos API", () => {
  beforeEach(() => {
    clearTodos();
  });

  describe("GET /api/todos", () => {
    it("should return an empty array when no todos exist", async () => {
      const res = await request(app).get("/api/todos");
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it("should return all todos", async () => {
      await request(app).post("/api/todos").send({ title: "Todo 1" });
      await request(app).post("/api/todos").send({ title: "Todo 2" });

      const res = await request(app).get("/api/todos");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
    });
  });

  describe("GET /api/todos/:id", () => {
    it("should return a single todo", async () => {
      const created = await request(app)
        .post("/api/todos")
        .send({ title: "Test Todo" });

      const res = await request(app).get(`/api/todos/${created.body.id}`);
      expect(res.status).toBe(200);
      expect(res.body.title).toBe("Test Todo");
      expect(res.body.completed).toBe(false);
      expect(res.body).toHaveProperty("id");
      expect(res.body).toHaveProperty("createdAt");
      expect(res.body).toHaveProperty("updatedAt");
    });

    it("should return 404 for non-existent todo", async () => {
      const res = await request(app).get(
        "/api/todos/00000000-0000-0000-0000-000000000000"
      );
      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Todo not found");
    });
  });

  describe("POST /api/todos", () => {
    it("should create a todo with title only", async () => {
      const res = await request(app)
        .post("/api/todos")
        .send({ title: "New Todo" });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe("New Todo");
      expect(res.body.completed).toBe(false);
      expect(res.body).toHaveProperty("id");
      expect(res.body).toHaveProperty("createdAt");
      expect(res.body).toHaveProperty("updatedAt");
    });

    it("should create a todo with completed flag", async () => {
      const res = await request(app)
        .post("/api/todos")
        .send({ title: "Done Todo", completed: true });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe("Done Todo");
      expect(res.body.completed).toBe(true);
    });

    it("should reject a todo without a title", async () => {
      const res = await request(app).post("/api/todos").send({});
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Validation failed");
    });

    it("should reject a todo with an empty title", async () => {
      const res = await request(app).post("/api/todos").send({ title: "" });
      expect(res.status).toBe(400);
      expect(res.body.error).toBe("Validation failed");
    });

    it("should reject a todo with a title exceeding 255 characters", async () => {
      const res = await request(app)
        .post("/api/todos")
        .send({ title: "a".repeat(256) });
      expect(res.status).toBe(400);
    });

    it("should reject a todo with invalid completed type", async () => {
      const res = await request(app)
        .post("/api/todos")
        .send({ title: "Test", completed: "yes" });
      expect(res.status).toBe(400);
    });
  });

  describe("PUT /api/todos/:id", () => {
    it("should update the title of a todo", async () => {
      const created = await request(app)
        .post("/api/todos")
        .send({ title: "Original" });

      const res = await request(app)
        .put(`/api/todos/${created.body.id}`)
        .send({ title: "Updated" });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("Updated");
      expect(res.body.completed).toBe(false);
    });

    it("should update the completed status of a todo", async () => {
      const created = await request(app)
        .post("/api/todos")
        .send({ title: "Test" });

      const res = await request(app)
        .put(`/api/todos/${created.body.id}`)
        .send({ completed: true });

      expect(res.status).toBe(200);
      expect(res.body.completed).toBe(true);
      expect(res.body.title).toBe("Test");
    });

    it("should update both title and completed", async () => {
      const created = await request(app)
        .post("/api/todos")
        .send({ title: "Test" });

      const res = await request(app)
        .put(`/api/todos/${created.body.id}`)
        .send({ title: "Updated", completed: true });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe("Updated");
      expect(res.body.completed).toBe(true);
    });

    it("should return 404 for non-existent todo", async () => {
      const res = await request(app)
        .put("/api/todos/00000000-0000-0000-0000-000000000000")
        .send({ title: "Nope" });
      expect(res.status).toBe(404);
    });

    it("should reject update with no fields", async () => {
      const created = await request(app)
        .post("/api/todos")
        .send({ title: "Test" });

      const res = await request(app)
        .put(`/api/todos/${created.body.id}`)
        .send({});

      expect(res.status).toBe(400);
    });

    it("should set updatedAt to a later time", async () => {
      const created = await request(app)
        .post("/api/todos")
        .send({ title: "Test" });

      // Small delay to ensure different timestamp
      await new Promise((r) => setTimeout(r, 10));

      const res = await request(app)
        .put(`/api/todos/${created.body.id}`)
        .send({ title: "Updated" });

      expect(res.status).toBe(200);
      expect(new Date(res.body.updatedAt).getTime()).toBeGreaterThanOrEqual(
        new Date(created.body.createdAt).getTime()
      );
    });
  });

  describe("DELETE /api/todos/:id", () => {
    it("should delete an existing todo", async () => {
      const created = await request(app)
        .post("/api/todos")
        .send({ title: "To Delete" });

      const res = await request(app).delete(
        `/api/todos/${created.body.id}`
      );
      expect(res.status).toBe(204);

      const getRes = await request(app).get(
        `/api/todos/${created.body.id}`
      );
      expect(getRes.status).toBe(404);
    });

    it("should return 404 for non-existent todo", async () => {
      const res = await request(app).delete(
        "/api/todos/00000000-0000-0000-0000-000000000000"
      );
      expect(res.status).toBe(404);
    });
  });
});
