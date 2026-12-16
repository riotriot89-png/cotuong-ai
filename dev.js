import { createServer } from "vite";
import owner from "./api/owner.js";
import game from "./api/game.js";
process.env.CNV_LOCAL = "1";
const server = await createServer({
  server: {
    fs: { deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.local*"] },
  },
  plugins: [
    {
      name: "local",
      configureServer(s) {
        s.middlewares.use((req, res, next) => {
          if (req.url === "/admintdd") req.url = "/admintdd.html";
          if (req.url?.startsWith("/.local")) {
            res.statusCode = 404;
            res.end();
            return;
          }
          next();
        });
        for (const [route, handler] of [
          ["/api/game", game],
          ["/api/owner", owner],
        ])
          s.middlewares.use(route, async (req, res) => {
            let data = "";
            for await (const c of req) data += c;
            try {
              req.body = JSON.parse(data);
            } catch {}
            await handler(req, res);
          });
      },
    },
  ],
});
await server.listen();
server.printUrls();
