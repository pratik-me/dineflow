import express from "express";

import {
  getDashboardCharts,
  getDashboardStats,
  getDashboardLists,
} from "../controllers/dashboard";

const dashboardRouter = express.Router();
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