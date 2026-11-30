const EmergencyRequest = require("../models/EmergencyRequest");
const { isDBConnected } = require("../config/db");

// In-memory fallback if MongoDB is not reachable
let fallbackRequests = [];

function formatRequest(doc) {
  if (!doc) return doc;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: obj.id,
    student: obj.student,
    type: obj.type,
    location: obj.location,
    description: obj.description,
    priority: obj.priority,
    status: obj.status,
    notes: obj.notes || [],
    time: obj.time,
  };
}

// Create emergency request
const createRequest = async (req, res) => {
  const {
    id,
    student,
    type,
    location,
    description,
    priority,
    status,
    notes,
    time,
  } = req.body;

  if (!id || !student || !type || !location || !description) {
    return res.status(400).json({
      success: false,
      message: "Required fields are missing",
    });
  }

  if (process.env.NODE_ENV === "production" && !isDBConnected()) {
    return res.status(503).json({
      success: false,
      message: "Database unavailable. Please try again later.",
    });
  }

  try {
    let created;

    if (isDBConnected()) {
      const existing = await EmergencyRequest.findOne({ id });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: "Request already exists",
        });
      }

      const doc = await EmergencyRequest.create({
        id,
        student,
        type,
        location,
        description,
        priority: priority || "Medium",
        status: status || "Pending",
        notes: notes || [],
        time: time || new Date().toLocaleString(),
      });

      created = formatRequest(doc);
    } else {
      if (fallbackRequests.some((request) => request.id === id)) {
        return res.status(409).json({
          success: false,
          message: "Request already exists",
        });
      }

      created = {
        id,
        student,
        type,
        location,
        description,
        priority: priority || "Medium",
        status: status || "Pending",
        notes: notes || [],
        time: time || new Date().toLocaleString(),
      };

      fallbackRequests.unshift(created);
    }

    const io = req.app.get("io");
    if (io) {
      io.emit("new-emergency-request", created);
    }

    return res.status(201).json({
      success: true,
      message: "Request created successfully",
      data: created,
    });
  } catch (error) {
    console.error("Create request error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create request",
    });
  }
};

// Get all requests
const getRequests = async (req, res) => {
  if (process.env.NODE_ENV === "production" && !isDBConnected()) {
    return res.status(503).json({
      success: false,
      message: "Database unavailable. Please try again later.",
    });
  }

  try {
    let data;

    if (isDBConnected()) {
      const docs = await EmergencyRequest.find().sort({ createdAt: -1 });
      data = docs.map(formatRequest);
    } else {
      data = fallbackRequests;
    }

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Get requests error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch requests",
    });
  }
};

// Update request
const updateRequest = async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  if (status !== undefined) {
    const allowedStatuses = [
      "Pending",
      "Acknowledged",
      "In Progress",
      "Resolved",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }
  }

  if (process.env.NODE_ENV === "production" && !isDBConnected()) {
    return res.status(503).json({
      success: false,
      message: "Database unavailable. Please try again later.",
    });
  }

  try {
    let updated = null;

    if (isDBConnected()) {
      const updateFields = {};
      if (status !== undefined) updateFields.status = status;
      if (notes !== undefined) updateFields.notes = notes;

      const doc = await EmergencyRequest.findOneAndUpdate(
        { id },
        { $set: updateFields },
        { new: true }
      );

      if (!doc) {
        return res.status(404).json({
          success: false,
          message: "Request not found",
        });
      }

      updated = formatRequest(doc);
    } else {
      const index = fallbackRequests.findIndex(
        (request) => request.id === id
      );

      if (index === -1) {
        return res.status(404).json({
          success: false,
          message: "Request not found",
        });
      }

      fallbackRequests[index] = {
        ...fallbackRequests[index],
        ...(status !== undefined && { status }),
        ...(notes !== undefined && { notes }),
      };

      updated = fallbackRequests[index];
    }

    const io = req.app.get("io");
    if (io) {
      io.emit("request-updated", updated);
    }

    return res.status(200).json({
      success: true,
      message: "Request updated successfully",
      data: updated,
    });
  } catch (error) {
    console.error("Update request error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update request",
    });
  }
};

module.exports = {
  createRequest,
  getRequests,
  updateRequest,
};
