import express from "express";
import {
  getDashboardStats,
  getEnrollmentTrends,
  getCoursePerformance,
  getCourseCategories,
  getWeeklyActivity,
  getRecentActivities,
} from "./dashboard.controller.js";

const router = express.Router();

router.get("/stats", getDashboardStats);
router.get("/enrollment-trends", getEnrollmentTrends);
router.get("/courses/performance", getCoursePerformance);
router.get("/courses/categories", getCourseCategories);
router.get("/weekly-activity", getWeeklyActivity);
router.get("/activities/recent", getRecentActivities);

export default router;
