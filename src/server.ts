import express from 'express';
import { z } from 'zod';

const app = express();
app.use(express.json());

const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
});

const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.string().email().optional(),
});

let users: Record<number, { id: number; name: string; email: string }> = {
  1: { id: 1, name: 'Alice', email: 'alice@example.com' },
};
let nextId = 2;

/** テスト用: ユーザーデータを初期状態にリセットする */
export function resetUsers(
  data: Record<number, { id: number; name: string; email: string }> = {
    1: { id: 1, name: 'Alice', email: 'alice@example.com' },
  }
): void {
  users = data;
  const ids = Object.keys(data).map(Number);
  nextId = ids.length > 0 ? Math.max(...ids) + 1 : 1;
}

// GET /users — ユーザー一覧を取得する
app.get('/users', (_req, res) => {
  res.json(Object.values(users));
});

// GET /users/:id — 特定のユーザーを取得する
app.get('/users/:id', (req, res) => {
  const user = users[Number(req.params.id)];
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json(user);
});

// POST /users — 新しいユーザーを作成する
app.post('/users', (req, res) => {
  const result = createUserSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: result.error.issues[0].message });
    return;
  }
  const id = nextId++;
  const user = { id, ...result.data };
  users[id] = user;
  res.status(201).json(user);
});

// PUT /users/:id — 特定のユーザーの情報を更新する
app.put('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = users[id];
  if (!existing) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const result = updateUserSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: result.error.issues[0].message });
    return;
  }
  const updated = { ...existing, ...result.data };
  users[id] = updated;
  res.json(updated);
});

// DELETE /users/:id — 特定のユーザーを削除する
app.delete('/users/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!users[id]) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  delete users[id];
  res.status(204).send();
});

if (require.main === module) {
  const port = 3001;
  app.listen(port, () => {
    console.log(`Provider server running on http://localhost:${port}`);
  });
}

export { app };
