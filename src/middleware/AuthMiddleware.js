const jwt = require("jsonwebtoken");
require("dotenv").config();

const authMiddleware = (req, res, next) => {
  var token = req.headers.authorization;
  if (token) {
    //check token is satrts with Bearer
    if (token.startsWith("Bearer ")) {
      //remove Bearer prefix..
      //Bearer lasmasj,oimhsuasmaoasiaijansjmsklasmasmsmlask
      token = token.split(" ")[1];
      //now verify with jwt
      try {

        const decoded = jwt.verify(token,process.env.JWT_SECRET)
        //if verify...
        next()

      } catch (err) {
        res.status(401).json({
          err: err,
        });
      }
    } else {
      res.status(401).json({
        message: "token is not bearer token",
      });
    }
  } else {
    res.status(401).json({
      message: "token is missing",
    });
  }
};
module.exports = authMiddleware