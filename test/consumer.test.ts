import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import path from 'path';
import { getUsers, getUser, createUser, updateUser, deleteUser } from '../src/client';

const { like, eachLike } = MatchersV3;

const provider = new PactV3({
  consumer: 'UserClient',
  provider: 'UserService',
  dir: path.resolve(__dirname, '..', 'pacts'),
});

describe('User API - Consumer', () => {
  // 1. ユーザー一覧取得（GET /users → 200）
  it('should get all users', async () => {
    /**
     * テスト構造の詳細
     * .given("状態")          → プロバイダの初期状態を指定
     * .uponReceiving("説明")  → テストケース名
     * .withRequest({...})     → リクエスト定義
     * .willRespondWith({...}) → 期待するレスポンス
     */
    provider
      .given('users exist')
      .uponReceiving('a request for all users')
      .withRequest({
        method: 'GET',
        path: '/users',
      })
      .willRespondWith({
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: eachLike({
          id: 1,
          name: 'Alice',
          email: 'alice@example.com',
        }),
      });

    await provider.executeTest(async (mockServer) => {
      const users = await getUsers(mockServer.url);
      expect(users).toHaveLength(1);
      expect(users[0].name).toBe('Alice');
    });
  });

  // 2. 特定ユーザー取得（GET /users/1 → 200）
  it('should get a user by ID', async () => {
    provider
      .given('a user with ID 1 exists')
      .uponReceiving('a request for user 1')
      .withRequest({
        method: 'GET',
        path: '/users/1',
      })
      .willRespondWith({
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: like({
          id: 1,
          name: 'Alice',
          email: 'alice@example.com',
        }),
      });

    await provider.executeTest(async (mockServer) => {
      const user = await getUser(mockServer.url, 1);
      expect(user.id).toBe(1);
      expect(user.name).toBe('Alice');
      expect(user.email).toBe('alice@example.com');
    });
  });

  // 3. ユーザー作成（POST /users → 201）
  it('should create a new user', async () => {
    provider
      .given('no users exist')
      .uponReceiving('a request to create a user')
      .withRequest({
        method: 'POST',
        path: '/users',
        headers: { 'Content-Type': 'application/json' },
        body: {
          name: 'Bob',
          email: 'bob@example.com',
        },
      })
      .willRespondWith({
        status: 201,
        headers: { 'Content-Type': 'application/json' },
        body: like({
          id: 1,
          name: 'Bob',
          email: 'bob@example.com',
        }),
      });

    await provider.executeTest(async (mockServer) => {
      const user = await createUser(mockServer.url, {
        name: 'Bob',
        email: 'bob@example.com',
      });
      expect(user.name).toBe('Bob');
      expect(user.email).toBe('bob@example.com');
      expect(user.id).toBeDefined();
    });
  });

  // 4. ユーザー更新（PUT /users/1 → 200）
  it('should update a user', async () => {
    provider
      .given('a user with ID 1 exists')
      .uponReceiving('a request to update user 1')
      .withRequest({
        method: 'PUT',
        path: '/users/1',
        headers: { 'Content-Type': 'application/json' },
        body: {
          name: 'Alice Updated',
        },
      })
      .willRespondWith({
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: like({
          id: 1,
          name: 'Alice Updated',
          email: 'alice@example.com',
        }),
      });

    await provider.executeTest(async (mockServer) => {
      const user = await updateUser(mockServer.url, 1, {
        name: 'Alice Updated',
      });
      expect(user.id).toBe(1);
      expect(user.name).toBe('Alice Updated');
    });
  });

  // 5. ユーザー削除（DELETE /users/1 → 204）
  it('should delete a user', async () => {
    provider
      .given('a user with ID 1 exists')
      .uponReceiving('a request to delete user 1')
      .withRequest({
        method: 'DELETE',
        path: '/users/1',
      })
      .willRespondWith({
        status: 204,
      });

    await provider.executeTest(async (mockServer) => {
      await deleteUser(mockServer.url, 1);
    });
  });
});
