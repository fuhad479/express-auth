import { Router } from "express";
import { signin } from "./auth.controller.ts";

const router = Router();

router.post("/google", signin);

export default router;
