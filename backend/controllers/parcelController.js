const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const Hub = require("../models/Hub");
const Parcel = require("../models/Parcel");
const parcelEvents = require("../events/parcelEvents");

// Strict forward status transition map for delivery agents
const NEXT_ALLOWED_STATUS = {
  booked: "in-transit",
  "in-transit": "out-for-delivery",
  "out-for-delivery": "delivered",
};

const generateTrackingId = () => {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
};

// POST /api/v1/parcels
const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId || !mongoose.Types.ObjectId.isValid(originHubId)) {
      return res.status(400).json({
        success: false,
        message: "A valid origin hub ID is required.",
      });
    }

    const hub = await Hub.findById(originHubId);

    if (!hub) {
      return res.status(400).json({
        success: false,
        message: "Origin hub does not exist.",
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: "Selected origin hub is currently not operational.",
      });
    }

    // Calculate charge on the server; ignore any client-supplied charge
    const baseCharge = 50 + 20 * weightKg;
    const charge = Math.round(
      serviceType === "express" ? baseCharge * 1.5 : baseCharge
    );

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: "booked",
    });

    const customer = await Customer.findById(req.user.id).select("email").lean();

    // Emit asynchronous notification event without blocking the HTTP 201 response
    parcelEvents.emit("parcel-booked", {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer?.email || "unknown",
    });

    return res.status(201).json({
      success: true,
      trackingId: parcel.trackingId,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

// GET /api/v1/parcels/my
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city");

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/v1/parcels/:id/cancel
const cancelParcel = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid parcel ID format.",
      });
    }

    const parcel = await Parcel.findById(id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found.",
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this parcel.",
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only parcels with status 'booked' can be cancelled.",
      });
    }

    parcel.status = "cancelled";
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/v1/parcels/:id/status
const updateParcelStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status: nextStatus } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid parcel ID format.",
      });
    }

    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: "Next status is required.",
      });
    }

    const parcel = await Parcel.findById(id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found.",
      });
    }

    const expectedNext = NEXT_ALLOWED_STATUS[parcel.status];

    if (!expectedNext || expectedNext !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${nextStatus}'.`,
      });
    }

    parcel.status = nextStatus;
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
