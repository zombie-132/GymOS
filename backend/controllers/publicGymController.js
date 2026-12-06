import Gym from "../models/Gym.js";

export const getPublicGym = async (req, res) => {
  try {
    const gym = await Gym.findOne({
      slug: process.env.PUBLIC_GYM_SLUG,
      isActive: true,
    })
      .select("name email phone address logo primaryColor -_id")
      .lean();

    if (!gym) {
      return res.status(404).json({
        success: false,
        message: "Gym not found.",
      });
    }

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      data: gym,
    });

  } catch (error) {
    console.error("Public gym error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load gym information.",
    });
  }
};