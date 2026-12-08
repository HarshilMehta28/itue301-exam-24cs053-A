const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (!originHubId || typeof originHubId !== "string" || !originHubId.trim()) {
    return res.status(400).json({
      success: false,
      message: "Origin hub ID is required",
    });
  }

  if (
    !destinationCity ||
    typeof destinationCity !== "string" ||
    !destinationCity.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Destination city must be a non-empty string",
    });
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === "" ||
    !Number.isFinite(parsedWeight) ||
    parsedWeight < 0.1 ||
    parsedWeight > 30
  ) {
    return res.status(400).json({
      success: false,
      message: "Weight must be a finite number between 0.1 and 30 kg",
    });
  }

  if (serviceType !== "standard" && serviceType !== "express") {
    return res.status(400).json({
      success: false,
      message: "Service type must be either standard or express",
    });
  }

  req.body.weightKg = parsedWeight;
  req.body.destinationCity = destinationCity.trim();
  req.body.originHubId = originHubId.trim();

  next();
};

module.exports = validateParcel;
