import {
    createCategory,
    deleteCategory,
    getCategories,
    updateCategory,
} from "../controllers/category.js";
import { checkRole } from "../middleware/checkRole.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { requirePermission } from "../middleware/requirePermission.js";

import express, { type Router } from "express";

const categoryRouter: Router = express.Router();
categoryRouter.post(
    "/create",
    requireAuth,
    requirePermission("create", "category"),
    checkRole(["ADMIN", "MANAGER"]),
    createCategory,
);
categoryRouter.get("/", getCategories);
categoryRouter.patch(
    "/update/:id",
    requireAuth,
    requirePermission("update", "category"),
    checkRole(["ADMIN", "MANAGER"]),
    updateCategory,
);
categoryRouter.delete(
    "/delete/:id",
    requireAuth,
    requirePermission("delete", "category"),
    checkRole(["ADMIN", "MANAGER"]),
    deleteCategory,
);

export default categoryRouter;