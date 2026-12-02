import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { app } from "../src/app.js";
import { myPool } from "../src/config/myPool.js";

let server;
let baseUrl;
let createdCategoryId;

const jsonHeaders = { "Content-Type": "application/json" };

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/categories`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await myPool.end();
});

describe("1. Consultas (GET /categories)", () => {
  it("deve listar todas as categorias ativas (200)", async () => {
    const res = await fetch(baseUrl);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body));
    assert.ok(body.length > 0);
  });

  it("deve buscar categoria por ID existente (200)", async () => {
    const res = await fetch(`${baseUrl}/1`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.id, 1);
    assert.ok(body.name);
    assert.ok(body.description);
  });

  it("deve retornar 400 ao buscar categoria com ID em texto", async () => {
    const res = await fetch(`${baseUrl}/abc`);
    assert.equal(res.status, 400);
  });

  it("deve retornar 400 ao buscar categoria com ID negativo", async () => {
    const res = await fetch(`${baseUrl}/-1`);
    assert.equal(res.status, 400);
  });

  it("deve retornar 404 ao buscar categoria inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`);
    assert.equal(res.status, 404);
  });
});

describe("2. Criação de categorias (POST /categories)", () => {
  it("deve cadastrar nova categoria (201)", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Infraestrutura e Servidores",
        description: "Manutenção de servidores físicos, virtuais, backups e storage",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.name, "Infraestrutura e Servidores");
    assert.equal(body.description, "Manutenção de servidores físicos, virtuais, backups e storage");

    createdCategoryId = body.id;
  });

  it("deve retornar 400 para JSON malformado", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: '{ "name": "Infraestrutura e Servidores", }',
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 quando o corpo da requisição estiver vazio", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 quando faltar campo obrigatório", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Categoria Incompleta",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 para descrição preenchida apenas com espaços", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Segurança da Informação",
        description: "    ",
      }),
    });

    assert.equal(res.status, 400);
  });
});

describe("3. Atualização completa (PUT /categories/:id)", () => {
  it("deve atualizar categoria existente (200)", async () => {
    const res = await fetch(`${baseUrl}/${createdCategoryId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Infraestrutura e Cloud",
        description: "Gerenciamento de servidores locais, nuvem e rotinas de backup",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.id, createdCategoryId);
    assert.equal(body.name, "Infraestrutura e Cloud");
    assert.equal(body.description, "Gerenciamento de servidores locais, nuvem e rotinas de backup");
  });

  it("deve retornar 400 ao atualizar categoria com ID inválido na URL", async () => {
    const res = await fetch(`${baseUrl}/abc`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Infraestrutura e Cloud",
        description: "Gerenciamento de servidores locais, nuvem e rotinas de backup",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 quando faltar campo obrigatório no PUT", async () => {
    const res = await fetch(`${baseUrl}/${createdCategoryId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Infraestrutura e Cloud",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 404 ao atualizar categoria inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Categoria Fantasma",
        description: "Descrição de teste",
      }),
    });

    assert.equal(res.status, 404);
  });
});

describe("4. Exclusão - Soft Delete (DELETE /categories/:id)", () => {
  it("deve excluir categoria existente (204)", async () => {
    const res = await fetch(`${baseUrl}/${createdCategoryId}`, {
      method: "DELETE",
    });

    assert.equal(res.status, 204);
  });

  it("deve retornar 404 ao tentar excluir a mesma categoria novamente", async () => {
    const res = await fetch(`${baseUrl}/${createdCategoryId}`, {
      method: "DELETE",
    });

    assert.equal(res.status, 404);
  });

  it("deve retornar 400 ao excluir categoria com ID inválido", async () => {
    const res = await fetch(`${baseUrl}/0`, {
      method: "DELETE",
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 404 ao excluir categoria inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`, {
      method: "DELETE",
    });

    assert.equal(res.status, 404);
  });
});
