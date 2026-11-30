const express = require("express");
const router = express.Router();

const {
  getRequests,
  updateRequest,
} = require("../controllers/requestController");
const { requireAuth } = require("../middleware/authMiddleware");

// Member 2: Security module
router.get("/", getRequests);
router.patch("/:id", requireAuth, updateRequest);

module.exports = router;
