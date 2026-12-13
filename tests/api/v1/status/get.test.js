import { describe, expect, inject, test } from "vitest";
import database from "../../../../infra/database.js";

const baseUrl = inject("baseUrl");

describe("GET /api/v1/status", () => {
  test("retorna 200 com a data atual e os dados do banco", async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const body = await response.json();

    expect(response.status).toBe(200);

    expect(new Date(body.updated_at).toISOString()).toBe(body.updated_at);

    const versionResult = await database.query("SHOW server_version;");
    const maxConnectionsResult = await database.query("SHOW max_connections;");

    expect(body.dependencies.database).toEqual({
      version: versionResult.rows[0].server_version,
      max_connections: Number(maxConnectionsResult.rows[0].max_connections),
      opened_connections: 1,
    });
  });
});

describe("GET /api/v1/status (sem expect)", () => {
  test("acessa a rota sem verificar nada", async () => {
    await fetch(`${baseUrl}/api/v1/status`);
  });
});
