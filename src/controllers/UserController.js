
const userSchema = require("../models/UserModel");
const mongoose = require("mongoose");
const mailsend = require("../utils/MailUtil")
const uploadToCloudinary = require("../utils/CloudinaryUtil")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
require("dotenv").config()

const getUsers = async (req, res) => {

  const users = await userSchema.find().populate("roleId","name");
  res.json({
    message: "user api called..",
    data: users,
  });
};
const getUserById = async (req, res) => {

  const id = req.params.id;
  console.log(id);

  const foundUser = await userSchema.findById(id);
  if (foundUser) {
    res.json({
      message: "user found",
      data: foundUser,
    });
  } else {
    res.json({
      message: "user not found",
    });
  }
};

const searchUserByName = async (req, res) => {

  const name = req.query.name;

  const foundUsers = await userSchema.find({ name: name });
  res.json({
    message: `user found with name ${name}`,
    data: foundUsers,
  });
};

const addUser = async (req, res) => {

  try {

    let profilePic;
    if (req.file) {
      const cloudinaryres = await uploadToCloudinary(req.file.path)

      profilePic = cloudinaryres.secure_url
    }

    if (!req.body.password) {
      return res.status(400).json({
        message: "password is required"
      })
    }

    const plainPassword = req.body.password;
    const savedPassword = bcrypt.hashSync(plainPassword,10)
    const savedUser = await userSchema.create({...req.body,password:savedPassword,profilePic});

    await mailsend(req.body.email,"WELCOME MAIL",`hi ${req.body.name} welcome to portal`)

    console.log("req.body", req.body);
    res.status(201).json({
      message: "user adde",
      data: savedUser,
    });
  } catch (err) {
    res.status(500).json({
      err: err,
    });
  }
};

const deleteUser = async (req, res) => {

  const id = req.params.id;
  try {

    const deletedUser = await userSchema.findByIdAndDelete(id);
    console.log("deleted user..", deletedUser);
    if (deletedUser) {
      res.status(200).json({
        message: "user deleted.",
      });
    } else {
      res.status(404).json({
        message: "user not found to delete",
      });
    }
  } catch (err) {
    res.status(500).json({
      err: err,
    });
  }
};

const updateUser = async (req, res) => {

  try {
    const id = req.params.id;
    const updatedUser = await userSchema.findByIdAndUpdate(id, req.body,{new:true});
    if (updatedUser) {
      res.status(200).json({
        message: "user updated",
        data: updatedUser,
      });
    } else {
      res.status(404).json({
        message: "user not found to update",
      });
    }
  } catch (err) {
    res.status(500).json({
      err: err,
    });
  }
};
const loginUser = async (req, res) => {
  try {
    const foundUserFromEmail = await userSchema.findOne({
      email: req.body.email
    });

    if (foundUserFromEmail) {

      if (bcrypt.compareSync(
        req.body.password,
        foundUserFromEmail.password
      )) {

        const token = jwt.sign(
  { id: foundUserFromEmail._id },
  process.env.JWT_SECRET,
  { expiresIn: 60 }
);

res.status(200).json({
  message: "login Success",
  data: foundUserFromEmail
});
      } else {

        res.status(401).json({
          message: "invalid cred"
        });

      }

    } else {

      res.status(404).json({
        message: "email not found register first"
      });

    }

  } catch (err) {

    res.status(500).json({
      err: err
    });

  }
};

module.exports = {
  getUsers,
  getUserById,
  searchUserByName,
  addUser,
  deleteUser,
  updateUser,
  loginUser
};

