import express, { type Response, type Request } from "express";

export const app = express();

app.get("/", (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Successful",
  });
});
