import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { app } from "../src/app.js";
import { myPool } from "../src/config/myPool.js";

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await myPool.end();
});

describe("Rotas gerais da aplicação (app.js)", () => {
  it("deve retornar a especificação OpenAPI em JSON (GET /docs/openapi.json)", async () => {
    const res = await fetch(`${baseUrl}/docs/openapi.json`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.openapi, "3.0.3");
  });

  it("deve verificar a saúde da API e do banco de dados (GET /health)", async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.message, "API is running");
    assert.ok(body.date);
  });

  it("deve retornar 404 para rota inexistente", async () => {
    const res = await fetch(`${baseUrl}/rota-que-nao-existe`);
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.equal(body.status, 404);
  });
});
