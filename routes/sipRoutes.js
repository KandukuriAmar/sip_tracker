const express = require("express");
const router = express.Router();
const sipController = require("../controllers/sipController");
const { verifyTokenBeforeRoutes } = require("../middleware/authMiddleware");

router.post("/", verifyTokenBeforeRoutes, sipController.createSip);
router.get("/:sipId", verifyTokenBeforeRoutes, sipController.getSipById);
router.post("/:sipId/process", verifyTokenBeforeRoutes, sipController.processSip);
router.get("/:sipId/transactions", verifyTokenBeforeRoutes, sipController.getSipTransactions);

module.exports = router;