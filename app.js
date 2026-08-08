
require("dotenv").config()
const express = require("express");

const app = express();
const dbConnection = require("./src/utils/DBConnection")
dbConnection()
app.use(express.json())

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      message: "Invalid JSON body",
      error: err.message,
      hint: "In Postman use Body > raw > JSON and send valid JSON, or use form-data when uploading profilepic."
    })
  }
  next(err)
})

const userRoutes = require("./src/routes/UserRoutes")
app.use(userRoutes)

const roleRoutes = require("./src/routes/RoleRoutes")
app.use("/role",roleRoutes)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`server started on port ${PORT}`);
});

