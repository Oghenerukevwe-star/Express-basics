import user from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

// Register User
const registerUser = async (req, res) => {
  try {
    // extract user information
    const { username, email, password } = req.body;

    // Check if the user is already existing
    const checkExistingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (checkExistingUser) {
      return res.status(400).json({
        message: "User with this username or email already exist",
      });
    } else {
      // hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      //   create user

      const user = await User.create({
        username: username,
        email: email,
        password: hashedPassword,
      });

      res.status(201).json({
        message: "User created successfully",
      });
    }
    checkExistingUser;
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong, please try again.",
    });
  }
};

export { registerUser };
