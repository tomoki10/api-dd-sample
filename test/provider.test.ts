import { Verifier } from "@pact-foundation/pact";
import path from "path";
import http from "http";
import { app, resetUsers } from "../src/server";

describe("User API - Provider", () => {
  let server: http.Server;
  const port = 3001;

  beforeAll(
    () =>
      new Promise<void>((resolve) => {
        server = app.listen(port, () => resolve());
      }),
  );

  afterAll(
    () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
      }),
  );

  it("should fulfill the pact with UserClient", async () => {
    const verifier = new Verifier({
      providerBaseUrl: `http://localhost:${port}`,
      pactUrls: [
        path.resolve(__dirname, "..", "pacts", "UserClient-UserService.json"),
      ],
      stateHandlers: {
        "users exist": async () => {
          resetUsers({
            1: { id: 1, name: "Alice", email: "alice@example.com" },
            2: { id: 2, name: "Bob", email: "bob@example.com" },
          });
        },
        "a user with ID 1 exists": async () => {
          resetUsers({
            1: { id: 1, name: "Alice", email: "alice@example.com" },
          });
        },
        "no users exist": async () => {
          resetUsers({});
        },
      },
    });

    await verifier.verifyProvider();
  });
});
