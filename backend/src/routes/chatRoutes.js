import { Router } from "express";
import {
  createThread,
  createThreadMessage,
  listThreadMessages,
  listThreads,
  markThreadRead,
  removeThread
} from "../controllers/chatController.js";
import { ensureAuthenticated } from "../middlewares/authMiddleware.js";

const chatRoutes = Router();

chatRoutes.use(ensureAuthenticated);
chatRoutes.get("/threads", listThreads);
chatRoutes.post("/threads", createThread);
chatRoutes.get("/threads/:id/messages", listThreadMessages);
chatRoutes.post("/threads/:id/messages", createThreadMessage);
chatRoutes.patch("/threads/:id/read", markThreadRead);
chatRoutes.delete("/threads/:id", removeThread);

export { chatRoutes };
