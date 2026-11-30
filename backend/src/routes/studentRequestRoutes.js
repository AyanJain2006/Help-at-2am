const express = require("express");
const router = express.Router();

const {
  createRequest,
} = require("../controllers/requestController");

// Member 1: Student module
router.post("/", createRequest);

module.exports = router;
