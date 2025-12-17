const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    const token = req.header('Authorization')

    if(!token){
        return res.status(401).json({message: "Access Denied. No token provided"});
    }

    try{
        const tokenString = token.replace("Bearer ","");
        const decoded = jwt.verify(tokenString, "secret123");

        req.user = decoded;
        next();
    } catch (error) {
        res.status(400).json({message: "Invalid Token"});
    }
}