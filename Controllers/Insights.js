import TransactionModel from "../Models/Transaction.js";
import userModel from "../Models/User.js";
import mongoose from "mongoose";

export const getIncomeExpense = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Please login Again",
      });
    }

    const userdata = await userModel
      .findOne({ email: user.email })
      .populate("Transactions");
    const transactions = userdata.Transactions;
    let income = 0;
    let expense = 0;

    transactions.forEach((t) => {
      if (t.type === "income") {
        income += t.amount;
      } else if (t.type === "expense") {
        expense += t.amount;
      }
    });

    const savings = income - expense;

    res.status(200).json({
      success: true,
      income,
      expense,
      savings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getCategoryInsights = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Please login Again",
      });
    }

    const userdata = await userModel.findOne({email}).populate({
      path: "transactions",
      match: { type: "expense" },
    });
      console.log("This is the user data:", userdata);
    const transactions = userdata.Transactions;

    console.log("This is the transactions data:", transactions);

    const categoryMap = {};

    transactions.forEach((t) => {
      if (!categoryMap[t.category]) {
        categoryMap[t.category] = 0;
      }
      categoryMap[t.category] += t.amount;
    });

    res.status(200).json({
      success: true,
      categories: categoryMap,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



export const getMonthlyTrends = async (req, res) => {
  try {
    const user = req.user;

    const trends = await TransactionModel.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(user.id),
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          totalIncome: {
            $sum: {
              $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
            },
          },
          totalExpense: {
            $sum: {
              $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
            },
          },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);

    res.status(200).json({
      success: true,
      trends,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



export const getRecentTransactions = async (req, res) => {
  try {
    const user = req.user;

    const transactions = await TransactionModel.find({
      user: user.id,
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};