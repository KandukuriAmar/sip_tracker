const express = require("express");
const router = express.Router();
const fundController = require("../controllers/fundController");
const { verifyTokenBeforeRoutes } = require("../middleware/authMiddleware");

router.post("/", verifyTokenBeforeRoutes, fundController.createFund);
router.get("/", verifyTokenBeforeRoutes, fundController.getAllFunds);
router.put("/:fundId/nav", verifyTokenBeforeRoutes, fundController.updateNAV);

module.exports = router;