import express, { Router } from "express";

import {
  getDashboardCharts,
  getDashboardStats,
  getDashboardLists,
} from "../controllers/dashboard.js";

const dashboardRouter: Router = express.Router();
dashboardRouter.get(
  "/stats",
  getDashboardStats,
);
dashboardRouter.get(
  "/charts",
  getDashboardCharts,
);
dashboardRouter.get(
  "/lists",
  getDashboardLists,
);

export default dashboardRouter;