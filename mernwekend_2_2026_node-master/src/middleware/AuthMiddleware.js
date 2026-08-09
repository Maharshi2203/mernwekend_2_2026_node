const jwt = require("jsonwebtoken");
require("dotenv").config();

const authMiddleware = (role)=>(req, res, next) => {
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
        console.log("decoded",decoded) //decoded { id: '6a7725ee0636f1103ebaca3a', iat: 1786193551, exp: 1786193611 }

        //db -->checl -->id -->role --??? admin 
        //hint use populate..
        //if role is admin --->next or else unauthorized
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