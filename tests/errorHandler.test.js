import { describe, it, mock } from "node:test";
import assert from "node:assert/strict";
import { errorHandler } from "../src/middlewares/errorHandler.js";

describe("Middleware errorHandler", () => {
  it("deve delegar para next(err) quando res.headersSent for true", () => {
    const err = new Error("Erro após envio de headers");
    const req = {};
    const res = { headersSent: true };
    const next = mock.fn();

    errorHandler(err, req, res, next);

    assert.equal(next.mock.calls.length, 1);
    assert.equal(next.mock.calls[0].arguments[0], err);
  });

  it("deve retornar 500 para erros inesperados (não operacionais)", () => {
    const consoleMock = mock.method(console, "error", () => {});
    const err = new Error("Falha crítica inesperada");
    const req = { method: "GET", originalUrl: "/teste" };

    let statusCode;
    let jsonBody;
    const res = {
      headersSent: false,
      status(code) {
        statusCode = code;
        return this;
      },
      json(body) {
        jsonBody = body;
        return this;
      },
    };
    const next = mock.fn();

    try {
      errorHandler(err, req, res, next);

      assert.equal(statusCode, 500);
      assert.deepEqual(jsonBody, { status: 500, message: "Internal server error" });
      assert.equal(consoleMock.mock.calls.length, 1);
    } finally {
      consoleMock.mock.restore();
    }
  });
});
