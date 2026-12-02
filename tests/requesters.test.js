import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { app } from "../src/app.js";
import { myPool } from "../src/config/myPool.js";

let server;
let baseUrl;
let createdRequesterId;

const jsonHeaders = { "Content-Type": "application/json" };

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/requesters`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await myPool.end();
});

describe("1. Consultas (GET /requesters)", () => {
  it("deve listar todos os solicitantes ativos (200)", async () => {
    const res = await fetch(baseUrl);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body));
    assert.ok(body.length > 0);
  });

  it("deve buscar solicitante por ID existente (200)", async () => {
    const res = await fetch(`${baseUrl}/1`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.id, 1);
    assert.ok(body.name);
    assert.ok(body.email);
    assert.ok(body.department);
  });

  it("deve retornar 400 ao buscar solicitante com ID em texto", async () => {
    const res = await fetch(`${baseUrl}/abc`);
    assert.equal(res.status, 400);
  });

  it("deve retornar 400 ao buscar solicitante com ID zero", async () => {
    const res = await fetch(`${baseUrl}/0`);
    assert.equal(res.status, 400);
  });

  it("deve retornar 404 ao buscar solicitante inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`);
    assert.equal(res.status, 404);
  });
});

describe("2. Criação de solicitantes (POST /requesters)", () => {
  it("deve cadastrar novo solicitante (201)", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Beatriz Rocha",
        email: "beatriz.rocha@empresa.com.br",
        department: "TI",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.name, "Beatriz Rocha");
    assert.equal(body.email, "beatriz.rocha@empresa.com.br");
    assert.equal(body.department, "TI");

    createdRequesterId = body.id;
  });

  it("deve retornar 400 para JSON malformado", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: '{ "name": "Beatriz Rocha", "email": "beatriz.rocha@empresa.com.br", }',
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

  it("deve retornar 400 quando faltarem campos obrigatórios", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Usuário Incompleto",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 para campos preenchidos apenas com espaços", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "   ",
        email: "teste@empresa.com.br",
        department: "TI",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 para formato de e-mail inválido", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Beatriz Rocha",
        email: "://rocha-sem-arroba.com",
        department: "TI",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 409 ao cadastrar solicitante com e-mail já existente", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Outra Pessoa",
        email: "beatriz.rocha@empresa.com.br",
        department: "Financeiro",
      }),
    });

    assert.equal(res.status, 409);
  });
});

describe("3. Atualização completa (PUT /requesters/:id)", () => {
  it("deve atualizar solicitante existente mantendo o mesmo e-mail (200)", async () => {
    const res = await fetch(`${baseUrl}/${createdRequesterId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Beatriz Rocha Silva",
        email: "beatriz.rocha@empresa.com.br",
        department: "Infraestrutura",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.id, createdRequesterId);
    assert.equal(body.name, "Beatriz Rocha Silva");
    assert.equal(body.email, "beatriz.rocha@empresa.com.br");
    assert.equal(body.department, "Infraestrutura");
  });

  it("deve retornar 400 ao atualizar solicitante com ID inválido na URL", async () => {
    const res = await fetch(`${baseUrl}/invalid-id`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Beatriz Rocha Silva",
        email: "beatriz.rocha@empresa.com.br",
        department: "Infraestrutura",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 quando faltar campo obrigatório no PUT", async () => {
    const res = await fetch(`${baseUrl}/${createdRequesterId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Beatriz Rocha Silva",
        email: "beatriz.rocha@empresa.com.br",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 ao atualizar solicitante com e-mail inválido", async () => {
    const res = await fetch(`${baseUrl}/${createdRequesterId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Beatriz Rocha Silva",
        email: "email-invalido",
        department: "Infraestrutura",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 409 ao atualizar solicitante usando e-mail de outro solicitante ativo", async () => {
    const res = await fetch(`${baseUrl}/${createdRequesterId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Beatriz Rocha Silva",
        email: "ana.souza@empresa.com.br",
        department: "Infraestrutura",
      }),
    });

    assert.equal(res.status, 409);
  });

  it("deve retornar 404 ao atualizar solicitante inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Beatriz Rocha Silva",
        email: "beatriz.novo@empresa.com.br",
        department: "Infraestrutura",
      }),
    });

    assert.equal(res.status, 404);
  });
});

describe("4. Exclusão - Soft Delete (DELETE /requesters/:id)", () => {
  it("deve excluir solicitante existente (204)", async () => {
    const res = await fetch(`${baseUrl}/${createdRequesterId}`, {
      method: "DELETE",
    });

    assert.equal(res.status, 204);
  });

  it("deve retornar 404 ao tentar excluir o mesmo solicitante novamente", async () => {
    const res = await fetch(`${baseUrl}/${createdRequesterId}`, {
      method: "DELETE",
    });

    assert.equal(res.status, 404);
  });

  it("deve retornar 400 ao excluir solicitante com ID inválido", async () => {
    const res = await fetch(`${baseUrl}/abc`, {
      method: "DELETE",
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 404 ao excluir solicitante inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`, {
      method: "DELETE",
    });

    assert.equal(res.status, 404);
  });
});

describe("5. Re-cadastro após Soft Delete (POST /requesters)", () => {
  it("deve permitir cadastrar novamente com o mesmo e-mail do solicitante excluído (201)", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Beatriz Rocha Retorno",
        email: "beatriz.rocha@empresa.com.br",
        department: "Segurança",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.name, "Beatriz Rocha Retorno");
    assert.equal(body.email, "beatriz.rocha@empresa.com.br");
    assert.equal(body.department, "Segurança");

    await fetch(`${baseUrl}/${body.id}`, { method: "DELETE" });
  });
});
