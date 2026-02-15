export interface User {
  id: number;
  name: string;
  email: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
}

/** GET /users — ユーザー一覧を取得する */
export async function getUsers(baseUrl: string): Promise<User[]> {
  const response = await fetch(`${baseUrl}/users`);
  if (!response.ok) {
    throw new Error(`Failed to fetch users: ${response.status}`);
  }
  return (await response.json()) as User[];
}

/** GET /users/:id — 特定のユーザーを取得する */
export async function getUser(baseUrl: string, id: number): Promise<User> {
  const response = await fetch(`${baseUrl}/users/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch user: ${response.status}`);
  }
  return (await response.json()) as User;
}

/** POST /users — 新しいユーザーを作成する */
export async function createUser(
  baseUrl: string,
  input: CreateUserInput,
): Promise<User> {
  const response = await fetch(`${baseUrl}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(`Failed to create user: ${response.status}`);
  }
  return (await response.json()) as User;
}

/** PUT /users/:id — 特定のユーザーの情報を更新する */
export async function updateUser(
  baseUrl: string,
  id: number,
  input: UpdateUserInput,
): Promise<User> {
  const response = await fetch(`${baseUrl}/users/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(`Failed to update user: ${response.status}`);
  }
  return (await response.json()) as User;
}

/** DELETE /users/:id — 特定のユーザーを削除する */
export async function deleteUser(
  baseUrl: string,
  id: number,
): Promise<void> {
  const response = await fetch(`${baseUrl}/users/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error(`Failed to delete user: ${response.status}`);
  }
}
