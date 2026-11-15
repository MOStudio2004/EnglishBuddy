const jwt = require("jsonwebtoken");

const authMiddleware = (req , res , next) => {
const authHeader = req.headers.authorization;


// this so backend could handle platforms
const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : req.cookies?.token;

if(!token){
    return res.status(401).json({
        status:"error",
        message: "Authentication required",
    });
}
let decoded
try {
     decoded = jwt.verify(token, process.env.JWT_SECRET);
} catch (error) {
    return res.status(401).json({
        status:"error",
        message:"Invalid or expired token"
    })
}


if(!decoded.userId){
    return res.status(401).json({
        status:"error",
        message:"Invalid token payload"
    })
}
req.user={
    userId : decoded.userId,
};

next();

};


module.exports = authMiddleware;