const express = require("express");
const router = express.Router();

const {
  createRequest,
  getRequests,
  updateRequest,
} = require("../controllers/requestController");
const { requireAuth } = require("../middleware/authMiddleware");

// Create emergency request
router.post("/", createRequest);

// Get all emergency requests
router.get("/", getRequests);

// Update emergency request (security staff only)
router.patch("/:id", requireAuth, updateRequest);

module.exports = router;
