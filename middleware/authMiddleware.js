const investors = require('../models/inverstor');

const verifyTokenBeforeRoutes = (req, res, next) => {
    const token = req.headers.authorization;
    if(token) {
        const decoded = investors.verifyToken(token);
        if(decoded) {
            req.user = decoded;
            next();
        } else {
            return res.status(401).json({
                message: "Invalid token"
            });
        }
    } else {
        return res.status(401).json({
            message: "Token missing"
        });
    }
}

module.exports = {
    verifyTokenBeforeRoutes
}