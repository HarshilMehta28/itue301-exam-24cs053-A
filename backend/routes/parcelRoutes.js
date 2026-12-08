const crypto = require("crypto");
const express = require("express");
const Customer = require("../models/Customer");
const Hub = require("../models/Hub");
const Parcel = require("../models/Parcel");
const parcelEvents = require("../events/parcelEvents");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

const router = express.Router();

const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

const generateTrackingId = () => {
  const timePart = Date.now().toString(36).toUpperCase();
  const randomPart = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `SP${timePart}${randomPart}`;
};

const calculateCharge = (weightKg, serviceType) => {
  let charge = 50 + 20 * weightKg;
  if (serviceType === "express") {
    charge *= 1.5;
  }
  return Math.round(charge);
};

// POST /api/v1/parcels (Customer only)
router.post(
  "/",
  authGuard,
  authorize("customer"),
  validateParcel,
  async (req, res, next) => {
    try {
      const { originHubId, destinationCity, weightKg, serviceType } = req.body;

      const hub = await Hub.findById(originHubId);
      if (!hub || !hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: "Origin hub is missing or currently non-operational",
        });
      }

      const charge = calculateCharge(weightKg, serviceType);
      const trackingId = generateTrackingId();

      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId: hub._id,
        destinationCity,
        weightKg,
        serviceType,
        charge,
        status: "booked",
      });

      const customer = await Customer.findById(req.user.id).select("email");

      parcelEvents.emit("parcel-booked", {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer ? customer.email : "",
      });

      return res.status(201).json({
        success: true,
        data: parcel,
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/parcels (Agent only - list all parcels for agent operations)
router.get("/", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city")
      .populate("customerId", "name email");

    return res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/parcels/my (Customer only)
router.get("/my", authGuard, authorize("customer"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city");

    return res.status(200).json({
      success: true,
      data: parcels,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/parcels/:id/cancel (Owner only)
router.patch(
  "/:id/cancel",
  authGuard,
  authorize("customer"),
  async (req, res, next) => {
    try {
      const existing = await Parcel.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found",
        });
      }

      if (existing.customerId.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "Access denied: you can only cancel your own parcels",
        });
      }

      if (existing.status !== "booked") {
        return res.status(400).json({
          success: false,
          message: "Only parcels with status 'booked' can be cancelled",
        });
      }

      const updated = await Parcel.findOneAndUpdate(
        {
          _id: req.params.id,
          customerId: req.user.id,
          status: "booked",
        },
        { $set: { status: "cancelled" } },
        { new: true, runValidators: true }
      );

      if (!updated) {
        return res.status(400).json({
          success: false,
          message: "Parcel status changed concurrently and cannot be cancelled",
        });
      }

      return res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }
);

// PATCH /api/v1/parcels/:id/status (Agent only)
router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      const { status: nextStatus } = req.body;

      if (!nextStatus || !FLOW.includes(nextStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid target status",
        });
      }

      const existing = await Parcel.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found",
        });
      }

      const currentIndex = FLOW.indexOf(existing.status);
      const nextIndex = FLOW.indexOf(nextStatus);

      if (currentIndex === -1 || nextIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid status transition from '${existing.status}' to '${nextStatus}'`,
        });
      }

      const updated = await Parcel.findOneAndUpdate(
        {
          _id: req.params.id,
          status: existing.status,
        },
        { $set: { status: nextStatus } },
        { new: true, runValidators: true }
      );

      if (!updated) {
        return res.status(400).json({
          success: false,
          message: "Parcel status changed concurrently",
        });
      }

      return res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
