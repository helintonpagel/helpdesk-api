import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { app } from "../src/app.js";
import { myPool } from "../src/config/myPool.js";

let server;
let baseUrl;
let createdTicketId;

const jsonHeaders = { "Content-Type": "application/json" };

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/tickets`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await myPool.end();
});

describe("1. Consultas, filtros e relatórios (GET /tickets)", () => {
  it("deve listar todos os chamados ativos (200)", async () => {
    const res = await fetch(baseUrl);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(body));
    assert.ok(body.length > 0);
  });

  it("deve filtrar chamados por status (200)", async () => {
    const res = await fetch(`${baseUrl}?status=OPEN`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.ok(body.every((ticket) => ticket.status === "OPEN"));
  });

  it("deve filtrar chamados por status em minúsculas - case-insensitive (200)", async () => {
    const res = await fetch(`${baseUrl}?status=in_progress`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.ok(body.every((ticket) => ticket.status === "IN_PROGRESS"));
  });

  it("deve filtrar chamados por prioridade (200)", async () => {
    const res = await fetch(`${baseUrl}?priority=HIGH`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.ok(body.every((ticket) => ticket.priority === "HIGH"));
  });

  it("deve filtrar chamados por categoria (200)", async () => {
    const res = await fetch(`${baseUrl}?category_id=1`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.ok(body.every((ticket) => ticket.category.id === 1));
  });

  it("deve filtrar combinando status, prioridade e categoria (200)", async () => {
    const res = await fetch(`${baseUrl}?status=IN_PROGRESS&priority=HIGH&category_id=1`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.ok(
      body.every((ticket) => ticket.status === "IN_PROGRESS" && ticket.priority === "HIGH" && ticket.category.id === 1),
    );
  });

  it("deve retornar 400 ao filtrar com status inválido", async () => {
    const res = await fetch(`${baseUrl}?status=CANCELLED`);
    assert.equal(res.status, 400);
  });

  it("deve retornar 400 ao filtrar com prioridade inválida", async () => {
    const res = await fetch(`${baseUrl}?priority=URGENT`);
    assert.equal(res.status, 400);
  });

  it("deve retornar 400 ao filtrar com category_id em texto", async () => {
    const res = await fetch(`${baseUrl}?category_id=abc`);
    assert.equal(res.status, 400);
  });

  it("deve retornar 400 ao filtrar com category_id zero", async () => {
    const res = await fetch(`${baseUrl}?category_id=0`);
    assert.equal(res.status, 400);
  });

  it("deve retornar a contagem de chamados ativos por status (200)", async () => {
    const res = await fetch(`${baseUrl}/count-by-status`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(typeof body.OPEN, "number");
    assert.equal(typeof body.IN_PROGRESS, "number");
    assert.equal(typeof body.CLOSED, "number");
  });

  it("deve buscar chamado por ID existente com técnico atribuído (200)", async () => {
    const res = await fetch(`${baseUrl}/1`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.id, 1);
    assert.ok(body.technician !== null);
  });

  it("deve buscar chamado por ID existente sem técnico atribuído (200)", async () => {
    const res = await fetch(`${baseUrl}/2`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.id, 2);
    assert.equal(body.technician, null);
  });

  it("deve retornar 400 ao buscar chamado com ID em texto", async () => {
    const res = await fetch(`${baseUrl}/abc`);
    assert.equal(res.status, 400);
  });

  it("deve retornar 400 ao buscar chamado com ID zero", async () => {
    const res = await fetch(`${baseUrl}/0`);
    assert.equal(res.status, 400);
  });

  it("deve retornar 404 ao buscar chamado inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`);
    assert.equal(res.status, 404);
  });
});

describe("2. Criação de chamados (POST /tickets)", () => {
  it("deve cadastrar novo chamado com status OPEN e technician null (201)", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Monitor piscando intermitentemente",
        description: "O segundo monitor da bancada apaga a cada 5 minutos quando conectado via HDMI.",
        priority: "MEDIUM",
        requesterId: 1,
        categoryId: 1,
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.status, "OPEN");
    assert.equal(body.technician, null);
    assert.equal(body.solution, null);

    createdTicketId = body.id;
  });

  it("deve retornar 400 para JSON malformado", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: '{ "title": "Monitor piscando", "priority": "MEDIUM", }',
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
        title: "Chamado incompleto",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 para campos preenchidos apenas com espaços", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "   ",
        description: "   ",
        priority: "LOW",
        requesterId: 1,
        categoryId: 1,
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 para prioridade inválida", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Teclado com tecla quebrada",
        description: "A tecla Enter não responde ao pressionar.",
        priority: "CRITICAL",
        requesterId: 1,
        categoryId: 1,
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 para requesterId ou categoryId inválidos", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Teclado com tecla quebrada",
        description: "A tecla Enter não responde ao pressionar.",
        priority: "LOW",
        requesterId: "abc",
        categoryId: -2,
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 404 para solicitante inexistente", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Sem acesso ao Wi-Fi",
        description: "Notebook não encontra a rede corporativa.",
        priority: "HIGH",
        requesterId: 999,
        categoryId: 3,
      }),
    });

    assert.equal(res.status, 404);
  });

  it("deve retornar 404 para categoria inexistente", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Sem acesso ao Wi-Fi",
        description: "Notebook não encontra a rede corporativa.",
        priority: "HIGH",
        requesterId: 1,
        categoryId: 999,
      }),
    });

    assert.equal(res.status, 404);
  });

  it("deve retornar 400 quando o corpo for um array JSON (validateBody)", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify([]),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 para requesterId booleano ou categoryId em branco (validateBodyIds)", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Teclado com tecla quebrada",
        description: "A tecla Enter não responde ao pressionar.",
        priority: "LOW",
        requesterId: true,
        categoryId: "   ",
      }),
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 400 quando requesterId e categoryId forem omitidos (branch null no service)", async () => {
    const res = await fetch(baseUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Chamado sem solicitante e categoria",
        description: "Testando ramificação nula no TicketService.",
        priority: "LOW",
      }),
    });

    assert.equal(res.status, 400);
  });
});

describe("3. Atualização e regras de negócio (PUT /tickets/:id)", () => {
  it("deve atribuir técnico e alterar status para IN_PROGRESS (200)", async () => {
    const res = await fetch(`${baseUrl}/${createdTicketId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Monitor piscando intermitentemente",
        description: "O segundo monitor da bancada apaga a cada 5 minutos quando conectado via HDMI.",
        status: "IN_PROGRESS",
        priority: "HIGH",
        solution: null,
        requesterId: 1,
        categoryId: 1,
        technicianId: 1,
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, "IN_PROGRESS");
    assert.equal(body.technician.id, 1);
  });

  it("deve registrar solução e alterar status para CLOSED (200)", async () => {
    const res = await fetch(`${baseUrl}/${createdTicketId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Monitor piscando intermitentemente",
        description: "O segundo monitor da bancada apaga a cada 5 minutos quando conectado via HDMI.",
        status: "CLOSED",
        priority: "HIGH",
        solution: "Substituído o cabo HDMI com mau contato e testada a estabilidade de vídeo.",
        requesterId: 1,
        categoryId: 1,
        technicianId: 1,
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.status, "CLOSED");
    assert.ok(body.solution);
  });

  it("deve retornar 400 ao atualizar chamado com ID inválido na URL", async () => {
    const res = await fetch(`${baseUrl}/invalid-id`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Monitor piscando intermitentemente",
        description: "Descrição atualizada.",
        status: "OPEN",
        priority: "LOW",
        solution: null,
        requesterId: 1,
        categoryId: 1,
        technicianId: null,
      }),
    });

    assert.equal(res.status, 400);
  });

  it("RN-17: deve retornar 400 ao alterar status para IN_PROGRESS sem técnico", async () => {
    const res = await fetch(`${baseUrl}/${createdTicketId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Monitor piscando intermitentemente",
        description: "O segundo monitor da bancada apaga a cada 5 minutos quando conectado via HDMI.",
        status: "IN_PROGRESS",
        priority: "HIGH",
        solution: null,
        requesterId: 1,
        categoryId: 1,
        technicianId: null,
      }),
    });

    assert.equal(res.status, 400);
  });

  it("RN-18: deve retornar 400 ao alterar status para CLOSED sem solução", async () => {
    const res = await fetch(`${baseUrl}/${createdTicketId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Monitor piscando intermitentemente",
        description: "O segundo monitor da bancada apaga a cada 5 minutos quando conectado via HDMI.",
        status: "CLOSED",
        priority: "HIGH",
        solution: null,
        requesterId: 1,
        categoryId: 1,
        technicianId: 1,
      }),
    });

    assert.equal(res.status, 400);
  });

  it("RN-18: deve retornar 400 ao alterar status para CLOSED com solução em branco", async () => {
    const res = await fetch(`${baseUrl}/${createdTicketId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Monitor piscando intermitentemente",
        description: "O segundo monitor da bancada apaga a cada 5 minutos quando conectado via HDMI.",
        status: "CLOSED",
        priority: "HIGH",
        solution: "    ",
        requesterId: 1,
        categoryId: 1,
        technicianId: 1,
      }),
    });

    assert.equal(res.status, 400);
  });

  it("RN-15/RN-19: deve retornar 400 para status e prioridade inválidos", async () => {
    const res = await fetch(`${baseUrl}/${createdTicketId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Monitor piscando intermitentemente",
        description: "O segundo monitor da bancada apaga a cada 5 minutos quando conectado via HDMI.",
        status: "PENDING",
        priority: "URGENT",
        solution: null,
        requesterId: 1,
        categoryId: 1,
        technicianId: 1,
      }),
    });

    assert.equal(res.status, 400);
  });

  it("RN-23: deve retornar 404 ao atribuir técnico inexistente", async () => {
    const res = await fetch(`${baseUrl}/${createdTicketId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Monitor piscando intermitentemente",
        description: "O segundo monitor da bancada apaga a cada 5 minutos quando conectado via HDMI.",
        status: "IN_PROGRESS",
        priority: "HIGH",
        solution: null,
        requesterId: 1,
        categoryId: 1,
        technicianId: 999,
      }),
    });

    assert.equal(res.status, 404);
  });

  it("deve retornar 404 ao atualizar chamado inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Chamado fantasma",
        description: "Descrição de teste.",
        status: "OPEN",
        priority: "LOW",
        solution: null,
        requesterId: 1,
        categoryId: 1,
        technicianId: null,
      }),
    });

    assert.equal(res.status, 404);
  });

  it("deve retornar 400 ao atualizar chamado com requesterId e categoryId nulos (branch null no service)", async () => {
    const res = await fetch(`${baseUrl}/${createdTicketId}`, {
      method: "PUT",
      headers: jsonHeaders,
      body: JSON.stringify({
        title: "Monitor piscando intermitentemente",
        description: "Descrição atualizada.",
        status: "OPEN",
        priority: "LOW",
        solution: null,
        requesterId: null,
        categoryId: null,
        technicianId: null,
      }),
    });

    assert.equal(res.status, 400);
  });
});

describe("4. Exclusão - Soft Delete (DELETE /tickets/:id)", () => {
  it("deve excluir chamado existente (204)", async () => {
    const res = await fetch(`${baseUrl}/${createdTicketId}`, {
      method: "DELETE",
    });

    assert.equal(res.status, 204);
  });

  it("deve retornar 404 ao tentar excluir o mesmo chamado novamente", async () => {
    const res = await fetch(`${baseUrl}/${createdTicketId}`, {
      method: "DELETE",
    });

    assert.equal(res.status, 404);
  });

  it("deve retornar 400 ao excluir chamado com ID inválido", async () => {
    const res = await fetch(`${baseUrl}/abc`, {
      method: "DELETE",
    });

    assert.equal(res.status, 400);
  });

  it("deve retornar 404 ao excluir chamado inexistente", async () => {
    const res = await fetch(`${baseUrl}/999`, {
      method: "DELETE",
    });

    assert.equal(res.status, 404);
  });
});
