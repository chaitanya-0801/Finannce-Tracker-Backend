import userModel from "../Models/User.js";
import FinanceProfileModel from "../Models/FinanceProfile.js";
import jsonwebtoken from "jsonwebtoken";
import bcrypt from "bcrypt";
import dotenv from "dotenv";

dotenv.config();

export const Signup = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (confirmPassword != password) {
      return res.status(400).json({
        success: false,
        message: "Password not match",
      });
    }
    const encryptedPassword = await bcrypt.hash(password, 10);
    const financeProfile=await FinanceProfileModel.create({
        income:0,
        expenses:0,
        balance:0,
    })

    const newUser = await userModel.create({
      name,
      email,
      password: encryptedPassword,
      role,
      FinanceProfile: financeProfile._id,
    });

    return res.status(200).json({
      success: true,
      message: "user created",
      newUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const Login = async (req, res) => {
  try {
    const { email, password} = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found please signup",
      });
    }

    const isPasswordSame = await bcrypt.compare(password, user.password);

    if (!isPasswordSame) {
      return res.status(400).json({
        success: false,
        message: "password not match",
      });
    }

    const payload = {
      id: user._id,
      email: user.email,
      role: user.role,
    };
    const token = jsonwebtoken.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const options = {
      httpOnly: true,
      secure: false, 
      sameSite: "Strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, 
    };

    res
      .cookie("token", token, options)
      .status(200)
      .json({
        success: true,
        message: "Login successful",
        token, // optional (for frontend debugging)
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
        },
      });


  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



export const switchRole = async (req, res) => {
  try {
    const { role } = req.body
    const userObj=req.user
    const allowedRoles = ["Viewer", "Analyst", "Admin"]

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role"
      })
    }
    const user = await userModel.findOne({ email: userObj.email })

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      })
    }

    user.role = role
    await user.save()

     const payload = {
      id: user._id,
      email: userObj.email,
      role: user.role,
    };
    const token = jsonwebtoken.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "7d"
    })

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "Strict"
    })

    res.status(200).json({
      success: true,
      message: "Role updated successfully",
      role: user.role
    })

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
}

export const Logout = async (req, res) => {
  try {
    res.clearCookie("token").status(200).json({
      success: true,
      message: "Logout successful"
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    })
  }
    }