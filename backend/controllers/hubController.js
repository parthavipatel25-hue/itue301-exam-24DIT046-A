const mongoose = require("mongoose");
const NodeCache = require("node-cache");
const Hub = require("../models/Hub");

// Cache hub list for 60 seconds
const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = "all_hubs";

// GET /api/v1/hubs
const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);

    if (cachedHubs) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);
    res.set("X-Cache", "MISS");

    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/v1/hubs/:id
const updateHub = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid hub ID format.",
      });
    }

    const hub = await Hub.findById(id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found.",
      });
    }

    if (typeof req.body?.isOperational === "boolean") {
      hub.isOperational = req.body.isOperational;
    } else {
      hub.isOperational = !hub.isOperational;
    }

    await hub.save();

    // Invalidate cached hub list after hub update
    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getHubs,
  updateHub,
};
