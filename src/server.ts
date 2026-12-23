import { app } from "./app.ts";

const server = app.listen(process.env.PORT);

server.on("listening", () => {
  console.log("server running");
});
