import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
        token = req.headers.authorization.split(" ")[1];
    }
    
    if (!token && req.headers.cookie) {
        const cookies = req.headers.cookie.split(';');
        for (const cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === 'catalogai_token') {
                token = value;
                break;
            }
        }
    }

    if (!token) {
        return res.status(401).json({ success: false, message: "Access Denied, No Token" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY || "chandresh33@");
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: "Invalid or Expired Token" });
    }
};

export default authMiddleware;
