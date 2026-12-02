import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { app } from "../src/app.js";
import { myPool } from "../src/config/myPool.js";

let server;
let baseUrl;
let createdTechnicianId;

const jsonHeaders = { "Content-Type": "application/json" };

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/technicians`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await myPool.end();
});

describe("1. Consultas (GET /technicians)", () => {
  it("deve listar todos os técnicos ativos (200)", async () => {
    const res = await fetch(baseUrl);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body));
    assert.ok(body.length > 0);
  });

  it("deve buscar técnico por ID existente (200)", async () => {
    const res = await fetch(`${baseUrl}/1`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.id, 1);
    assert.ok(body.name);
    assert.ok(body.email);
  });

  it("deve retornar 400 ao buscar técnico com ID em texto", async () => {
    const res = await fetch(`${baseUrl}/abc`);
    assert.equal(res.status, 400);
  });

  it("deve retornar 400 ao buscar técnico com ID zero", async () => {
    const res = await fetch(`${baseUrl}/0`);
    assert.equal(res.status, 400);
  });

  it("deve retornar 404 ao buscar técnico inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`);
    assert.equal(res.status, 404);
  });
});

describe("2. Criação de técnicos (POST /technicians)", () => {
  it("deve cadastrar novo técnico (201)", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Diego Almeida",
        email: "diego.almeida@helpdesk.com.br",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.name, "Diego Almeida");
    assert.equal(body.email, "diego.almeida@helpdesk.com.br");

    createdTechnicianId = body.id;
  });

  it("deve retornar 400 para JSON malformado", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: '{ "name": "Diego Almeida", "email": "diego.almeida@helpdesk.com.br", }',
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
        name: "Técnico Sem Email",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 para campo preenchido apenas com espaços", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "   ",
        email: "vazio@helpdesk.com.br",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 para formato de e-mail inválido", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Diego Almeida",
        email: "://almeida-invalido.com",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 409 ao cadastrar técnico com e-mail já existente", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Outro Técnico",
        email: "diego.almeida@helpdesk.com.br",
      }),
    });

    assert.equal(res.status, 409);
  });
});

describe("3. Atualização completa (PUT /technicians/:id)", () => {
  it("deve atualizar técnico existente mantendo o mesmo e-mail (200)", async () => {
    const res = await fetch(`${baseUrl}/${createdTechnicianId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Diego Almeida Junior",
        email: "diego.almeida@helpdesk.com.br",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.id, createdTechnicianId);
    assert.equal(body.name, "Diego Almeida Junior");
    assert.equal(body.email, "diego.almeida@helpdesk.com.br");
  });

  it("deve retornar 400 ao atualizar técnico com ID inválido na URL", async () => {
    const res = await fetch(`${baseUrl}/invalid-id`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Diego Almeida Junior",
        email: "diego.almeida@helpdesk.com.br",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 quando faltar campo obrigatório no PUT", async () => {
    const res = await fetch(`${baseUrl}/${createdTechnicianId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Diego Almeida Junior",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 ao atualizar técnico com e-mail inválido", async () => {
    const res = await fetch(`${baseUrl}/${createdTechnicianId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Diego Almeida Junior",
        email: "email-invalido",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 409 ao atualizar técnico usando e-mail de outro técnico ativo", async () => {
    const res = await fetch(`${baseUrl}/${createdTechnicianId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Diego Almeida Junior",
        email: "carlos.silva@helpdesk.com.br",
      }),
    });

    assert.equal(res.status, 409);
  });

  it("deve retornar 404 ao atualizar técnico inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Diego Almeida Junior",
        email: "diego.novo@helpdesk.com.br",
      }),
    });

    assert.equal(res.status, 404);
  });
});

describe("4. Exclusão - Soft Delete (DELETE /technicians/:id)", () => {
  it("deve excluir técnico existente (204)", async () => {
    const res = await fetch(`${baseUrl}/${createdTechnicianId}`, {
      method: "DELETE",
    });

    assert.equal(res.status, 204);
  });

  it("deve retornar 404 ao tentar excluir o mesmo técnico novamente", async () => {
    const res = await fetch(`${baseUrl}/${createdTechnicianId}`, {
      method: "DELETE",
    });

    assert.equal(res.status, 404);
  });

  it("deve retornar 400 ao excluir técnico com ID inválido", async () => {
    const res = await fetch(`${baseUrl}/abc`, {
      method: "DELETE",
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 404 ao excluir técnico inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`, {
      method: "DELETE",
    });

    assert.equal(res.status, 404);
  });
});

describe("5. Re-cadastro após Soft Delete (POST /technicians)", () => {
  it("deve permitir cadastrar novamente com o mesmo e-mail do técnico excluído (201)", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        name: "Diego Almeida Retorno",
        email: "diego.almeida@helpdesk.com.br",
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.name, "Diego Almeida Retorno");
    assert.equal(body.email, "diego.almeida@helpdesk.com.br");

    await fetch(`${baseUrl}/${body.id}`, { method: "DELETE" });
  });
});
