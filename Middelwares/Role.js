import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        try {
               const token = req.cookies.token || req.header("Authorization")?.replace("Bearer ", "");

            if (!token) {
                return res.status(401).json({
                    success: false,
                    message: "No token found"
                })
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET)

            if (!roles.includes(decoded.role)) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied"
                })
            }

            req.user = decoded

            next()

        } catch (error) {
            console.log(error)
            return res.status(401).json({
                success: false,
                message: "Invalid token"
            })
        }
    }
}