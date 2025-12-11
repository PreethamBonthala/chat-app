import express from "express";
import { getMessages } from "../controllers/messageController.js";

const router = express.Router();

router.get("/:selectedUserId/me", getMessages);


export default router;
