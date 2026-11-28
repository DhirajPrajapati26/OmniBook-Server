import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import {
  assignServiceToProvider,
  getProvidersByService,
} from "../controllers/providerServiceController.js";

const router = express.Router();

router.post(
  "/admin/assign",
  authMiddleware,
  adminMiddleware,

  assignServiceToProvider,
);

router.get("/service/:serviceId", getProvidersByService);

export default router;
