// MCP falso por stdio para testar o bin/hydra-q sem banco nem container.
import readline from "node:readline";

const MAX_ROWS = 3;
const send = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");
const text = (id, t) => send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: t }] } });

readline.createInterface({ input: process.stdin }).on("line", (line) => {
  const msg = JSON.parse(line);
  if (msg.id === undefined) return;
  const { name, arguments: args = {} } = msg.params ?? {};
  if (msg.method === "initialize") return send({ jsonrpc: "2.0", id: msg.id, result: { capabilities: {} } });
  if (msg.method === "tools/list") {
    return send({
      jsonrpc: "2.0",
      id: msg.id,
      result: { tools: [{ name: "query_database_jsonl", inputSchema: { properties: { query: {}, profile: {} } } }] },
    });
  }
  if (name === "describe_profile") return text(msg.id, JSON.stringify({ name: args.profile, maxRows: MAX_ROWS }));
  if (name === "query_database_jsonl") {
    const n = Math.min(Number(args.query.match(/\d+/)?.[0] ?? 1), MAX_ROWS);
    return text(msg.id, Array.from({ length: n }, (_, i) => JSON.stringify({ ID: i + 1 })).join("\n"));
  }
  // qualquer outra ferramenta fica sem resposta, para exercitar o timeout
});
