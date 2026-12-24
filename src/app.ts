import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import { AppError } from "./lib/errors.ts";
import auth from "./modules/auth/auth.route.ts";

export const app = express();

app.use(express.json());
app.use(cors({ origin: process.env.ORIGIN_CLIENT }));

app.use("/api/v1/auth", auth);
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  const status = error instanceof AppError ? error.status : 500;

  res.status(status).json({
    success: false,
    message: status === 500 ? "Something went wrong" : error.message,
    data: null,
  });
});
