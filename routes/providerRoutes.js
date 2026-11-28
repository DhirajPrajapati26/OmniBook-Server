import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import {
  createProvider,
  getProviders,
  getActiveProviders,
  updateProviderSchedule,
} from "../controllers/providerController.js";

const router = express.Router();

router.post("/admin", authMiddleware, adminMiddleware, createProvider);

router.get(
  "/",
  (req, res, next) => {
    req.query.activeOnly = "true";
    next();
  },
  getProviders,
);

router.get("/", getActiveProviders);

// Admin list including inactive providers.
router.get("/admin", authMiddleware, adminMiddleware, getProviders);

router.patch(
  "/admin/:providerId/schedule",
  authMiddleware,
  adminMiddleware,
  updateProviderSchedule,
);

export default router;
