import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import config from "../helpers/config.js";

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
        data: {
          username: user.username,
          email: user.email,
          role: user.role,
        },
      });
    }
    checkExistingUser;
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong, please try again.",
    });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    // Extract user information
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Provide login credentials",
      });
    }

    // Find user by email
    const user = await User.findOne({ email });

    // Check if user exists
    if (!user) {
      return res.status(404).json({
        message: "Invalid login credentials",
      });
    }

    // Compare password
    const isPasswordMatch = await bcrypt.compare(password, user.password);

    // Check if password is incorrect
    if (!isPasswordMatch) {
      return res.status(401).json({
        message: "Invalid login credentials",
      });
    } else {
      const token = jwt.sign(
        {
          user_id: user._id.toString(),
          email: user.email,
          role: user.role,
        },
        config.JWT_SECRET_KEY,
        {
          expiresIn: "1d",
        },
      );

      // set token in cookie
      return res
        .cookie("token", token, {
          httpOnly: true,
          secure: config.NODE_ENV === "production",
          path: "/",
          maxAge: 24 * 60 * 60 * 1000, // 1 day
        })
        .status(200)
        .json({
          message: "Login successful",
          data: {
            username: user.username,
            email: user.email,
            role: user.role,
          },
        });
    }
  } catch (error) {
    console.error("Login error", error.message);
    res.status(500).json({
      message: "Something went wrong, please try again.",
    });
  }
};

const logoutUser = async (req, res) => {};

export { registerUser, loginUser };
