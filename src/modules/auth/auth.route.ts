import { Router } from "express";
import { signin, signinGoogle, signup } from "./auth.controller.ts";
import {
  signinSchema,
  userSchema,
  validate,
} from "../../middlewares/signup-validator.ts";

const router = Router();

router.post("/google", signinGoogle);
router.post("/signin", validate(signinSchema), signin);
router.post("/signup", validate(userSchema), signup);

export default router;
