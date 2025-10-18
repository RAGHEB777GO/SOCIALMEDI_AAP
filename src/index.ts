import { server, connectDB, port } from "./app.controller";

connectDB()
  .then(() => {
    server.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port} ......😈😈😈`);
    });
  })
  .catch((err) => console.error("❌ Failed to connect to DB:", err));
