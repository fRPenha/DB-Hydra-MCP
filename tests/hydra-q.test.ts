import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

const run = (args: string[], env: Record<string, string> = {}) =>
  spawnSync("python3", ["bin/hydra-q", ...args], {
    encoding: "utf8",
    env: { ...process.env, HYDRA_MCP_CMD: "node tests/fixtures/fake-mcp.mjs", ...env },
  });

test("hydra-q q devolve JSONL", () => {
  const r = run(["q", "demo", "select 2"]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.stdout.trim().split("\n").map((l) => JSON.parse(l)), [{ ID: 1 }, { ID: 2 }]);
  assert.equal(r.stderr, "");
});

test("hydra-q avisa quando o resultado bate no maxRows do perfil", () => {
  const r = run(["q", "demo", "select 9"]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim().split("\n").length, 3);
  assert.match(r.stderr, /truncado no maxRows=3/);
});

test("hydra-q --max corta a saída e informa o total", () => {
  const r = run(["q", "demo", "select 2", "--max", "1"]);
  assert.equal(r.stdout.trim().split("\n").length, 1);
  assert.match(r.stderr, /2 linhas; mostradas 1/);
});

test("hydra-q encerra com erro quando o MCP não responde", () => {
  const r = run(["call", "sem_resposta"], { HYDRA_Q_TIMEOUT: "1" });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /timeout de 1s/);
});
