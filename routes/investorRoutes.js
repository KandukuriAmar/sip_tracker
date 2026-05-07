const router = require("express").Router();
const investorController = require("../controllers/inverstorController");
const { verifyTokenBeforeRoutes } = require("../middleware/authMiddleware");


router.post("/", investorController.createInvestor);
router.post("/login", investorController.loginUser);
router.post("/logout", verifyTokenBeforeRoutes, investorController.logoutUser);
router.get("/getallinvestors", verifyTokenBeforeRoutes, investorController.getAllInvestors);
router.get("/:investorId/holdings", verifyTokenBeforeRoutes, investorController.getHoldings);
router.get("/:investorId/networth", verifyTokenBeforeRoutes, investorController.getNetWorth);
router.get("/:investorId", verifyTokenBeforeRoutes, investorController.getInvestorById);

module.exports = router;
