import Gym from "../models/Gym.js";

// Get gym settings

export const getSettings = async (req, res) => {
  try {
    const gym = await Gym.findById(req.gymId)
      .select("name email phone address logo primaryColor slug");

    if (!gym) {
      return res.status(404).json({
        success: false,
        message: "Gym not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: gym,
    });

  } catch (error) {
    console.error("Get settings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load gym settings.",
    });
  }
};

// Update gym settings

export const updateSettings = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      address,
      logo,
      primaryColor,
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid gym name.",
      });
    }

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address.",
      });
    }

    if (
      typeof phone !== "string" ||
      !/^[6-9]\d{9}$/.test(phone.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit mobile number.",
      });
    }

    if (
      typeof address !== "string" ||
      !address.trim() ||
      address.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid gym address.",
      });
    }

    if (
      typeof primaryColor !== "string" ||
      !/^#[0-9a-fA-F]{6}$/.test(primaryColor)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid brand color.",
      });
    }

    const logoPath = logo || "/optimum-logo.png";

    if (
      typeof logoPath !== "string" ||
      !/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(png|jpg|jpeg|webp|svg)$/i.test(logoPath)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid local logo path.",
      });
    }

    const gym = await Gym.findByIdAndUpdate(
      req.gymId,
      {
        $set: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          address: address.trim(),
          logo: logoPath,
          primaryColor,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("name email phone address logo primaryColor slug");

    if (!gym) {
      return res.status(404).json({
        success: false,
        message: "Gym not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Gym settings updated successfully.",
      data: gym,
    });

  } catch (error) {
    console.error("Update settings error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "These gym details are already in use.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid gym details.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update gym settings.",
    });
  }
};