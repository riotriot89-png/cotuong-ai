import { createServer } from "vite";
import game from "./api/game.js";
process.env.CNV_LOCAL = "1";
const server = await createServer({
  plugins: [
    {
      name: "local",
      configureServer(s) {
        s.middlewares.use("/api/game", async (req, res) => {
          let data = "";
          for await (const c of req) data += c;
          try {
            req.body = JSON.parse(data);
          } catch {}
          await game(req, res);
        });
      },
    },
  ],
});
await server.listen();
server.printUrls();
