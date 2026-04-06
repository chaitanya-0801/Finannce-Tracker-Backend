import TransactionModel from "../Models/Transaction.js";
import userModel from "../Models/User.js";
import FinanceProfileModel from "../Models/FinanceProfile.js";

export const getAllTransaction = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Please login Again",
      });
    }
    const getUser = await userModel
      .findOne({ email: user.email })
      .populate("Transactions");
    return res.status(200).json({
      success: true,
      message: "Transactions Fetched Successfully",
      transactions: getUser.Transactions,
    });
  } catch (error) {
    console.error("Error adding transaction:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while adding the transaction",
    });
  }
};

export const getFinanceProfile = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Please login Again",
            });
        }
        const getUser = await userModel.findOne({ email: user.email }).populate("FinanceProfile");
        return res.status(200).json({
            success: true,
            message: "Finance Profile Fetched Successfully",
            financeProfile: getUser.FinanceProfile,
        });
    } catch (error) {
        console.error("Error fetching finance profile:", error);
        return res.status(500).json({
            success: false,
            message: "An error occurred while fetching the finance profile",
        });
    }
}

export const getUserDetails = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Please login Again",
            });
        }
        const getUser = await userModel.findOne({ email: user.email })
        return res.status(200).json({
            success: true,
            message: "User Details Fetched Successfully",
            userDetails: {
                name: getUser.name,
                email: getUser.email
            },
        });
    } catch (error) {
        console.error("Error fetching user details:", error);
        return res.status(500).json({
            success: false,
            message: "An error occurred while fetching the user details",
        });

    }
}