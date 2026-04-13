import { Router } from "express";
import {
  createItem,
  deleteItemById,
  listItems,
  updateItemById
} from "../controllers/itemController.js";
import { ensureAuthenticated } from "../middlewares/authMiddleware.js";

const itemRoutes = Router();

itemRoutes.use(ensureAuthenticated);
itemRoutes.get("/", listItems);
itemRoutes.post("/", createItem);
itemRoutes.put("/:id", updateItemById);
itemRoutes.delete("/:id", deleteItemById);

export { itemRoutes };
