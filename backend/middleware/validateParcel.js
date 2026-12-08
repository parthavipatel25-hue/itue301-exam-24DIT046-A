// Validate POST /api/v1/parcels input before any database call
const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body || {};

  if (typeof destinationCity !== "string" || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: "Destination city is required and must be a non-empty string.",
    });
  }

  if (
    typeof weightKg !== "number" ||
    !Number.isFinite(weightKg) ||
    weightKg < 0.1 ||
    weightKg > 30
  ) {
    return res.status(400).json({
      success: false,
      message: "Weight must be a valid number between 0.1 and 30 kg.",
    });
  }

  if (serviceType !== "standard" && serviceType !== "express") {
    return res.status(400).json({
      success: false,
      message: "Service type must be either 'standard' or 'express'.",
    });
  }

  return next();
};

module.exports = validateParcel;
