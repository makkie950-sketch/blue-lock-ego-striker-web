import { createServer } from "node:http";

const port = Number(process.env.PORT ?? 3001);

const server = createServer((_request, response) => {
  response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify({
    name: "BLUE LOCK – EGO STRIKER WEB",
    status: "server-foundation",
    message: "Multiplayer services are not implemented yet."
  }));
});

server.listen(port, "0.0.0.0", () => {
  console.log(`EGO STRIKER foundation server listening on :${port}`);
});