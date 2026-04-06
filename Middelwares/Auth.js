import jsonwebtoken from 'jsonwebtoken'
import dotenv from 'dotenv'
dotenv.config()

export const isAuthenticated = (req, res, next) => {
  try {
    const token = req.cookies.token || req.header("Authorization")?.replace("Bearer ", "");
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please login",
      });
    }

    const decoded = jsonwebtoken.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid token",
    });
  }
};