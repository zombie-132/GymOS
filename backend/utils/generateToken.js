import jwt from "jsonwebtoken";

const generateToken = (userId, tokenVersion = 0) => {
  return jwt.sign(
    {
      userId: userId.toString(),
      tokenVersion,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      algorithm: "HS256",
      issuer: "gymos",
      audience: "gymos-users",
    }
  );
};

export default generateToken;