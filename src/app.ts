import express from "express";
import cors from "cors";
import auth from "./modules/auth/auth.route.ts";

export const app = express();

app.use(express.json());
app.use(cors({ origin: process.env.ORIGIN_CLIENT }));

app.use("/api/v1/auth", auth);
