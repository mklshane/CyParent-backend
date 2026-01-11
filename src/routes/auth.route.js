import express from "express";
import { ClerkExpressRequireAuth } from "@clerk/clerk-sdk-node";
import {
  syncUser,
  getCurrentUser,
  checkUser,
} from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/sync-user", ClerkExpressRequireAuth(), syncUser);
router.get("/me", ClerkExpressRequireAuth(), getCurrentUser);
router.get("/check/:clerkId", ClerkExpressRequireAuth(), checkUser);

export default router;
