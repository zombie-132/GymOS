const verifyOrigin = (req, res, next) => {
  const origin = req.get("origin");

  if (origin !== process.env.CLIENT_URL) {
    return res.status(403).json({
      success: false,
      message: "Untrusted request origin",
    });
  }

  next();
};

export default verifyOrigin;