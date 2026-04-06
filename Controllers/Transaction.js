import TransactionModel from "../Models/Transaction.js";
import userModel from "../Models/User.js";
import FinanceProfileModel from "../Models/FinanceProfile.js";

export const NewTransaction = async (req, res) => {
  try {
    const user = req.user;
    const { amount, type, date, note, category } = req.body;
    if (!amount || !type || !category) {
      return res.status(400).json({
        success: false,
        message: "Please fill required Data",
      });
    }

    const getUser = await userModel.findOne({ email: user.email });
    const newTransaction = await TransactionModel.create({
      amount,
      type,
      date,
      note,
      category,
      user: getUser._id,
    });

    const userFinaceProfile = await FinanceProfileModel.findById(
      getUser.FinanceProfile,
    );
    const amountNum = Number(amount);
    if (type === "income") {
      userFinaceProfile.income += amountNum;
      userFinaceProfile.balance += amountNum;
    } else if (type === "expense") {
      userFinaceProfile.expenses += amountNum;
      userFinaceProfile.balance -= amountNum;
    }
    await userFinaceProfile.save();
    getUser.Transactions.push(newTransaction._id);
    await getUser.save();
    return res.status(201).json({
      success: true,
      message: "Transaction Added Successfully",
      transaction: newTransaction,
    });
  } catch (error) {
    console.error("Error adding transaction:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while adding the transaction",
    });
  }
};
export const updateTransaction = async (req, res) => {
  try {
    const user = req.user;
    const { id } = req.params;
    const { amount, type, date, note, category } = req.body;

    const transaction = await TransactionModel.findOne({
      _id: id,
      user: user.id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    // 🔥 OLD VALUES
    const oldAmount = transaction.amount;
    const oldType = transaction.type;

    // 🔥 UPDATE FIELDS
    if (amount !== undefined) transaction.amount = amount;
    if (type !== undefined) transaction.type = type;
    if (date !== undefined) transaction.date = date;
    if (note !== undefined) transaction.note = note;
    if (category !== undefined) transaction.category = category;

    await transaction.save();

    const userData = await userModel.findOne({ email: user.email });
    const finance = await FinanceProfileModel.findById(userData.FinanceProfile);

    if (oldType === "income") {
      finance.income -= oldAmount;
      finance.balance -= oldAmount;
    } else {
      finance.expenses -= oldAmount;
      finance.balance += oldAmount;
    }

    const newAmount = Number(transaction.amount);

    if (transaction.type === "income") {
      finance.income += newAmount;
      finance.balance += newAmount;
    } else {
      finance.expenses += newAmount;
      finance.balance -= newAmount;
    }

    await finance.save();

    return res.status(200).json({
      success: true,
      message: "Transaction updated successfully",
      transaction,
    });

  } catch (error) {
    console.error("Error updating transaction:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while updating the transaction",
    });
  }
};


export const deleteTransaction = async (req, res) => {
  try {
    const user = req.user;
    const { id } = req.params;

    // 🔥 STEP 1: FIND TRANSACTION FIRST
    const transaction = await TransactionModel.findOne({
      _id: id,
      user: user.id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    // 🔥 STEP 2: GET USER & FINANCE PROFILE
    const userData = await userModel.findOne({ email: user.email });
    const finance = await FinanceProfileModel.findById(
      userData.FinanceProfile
    );

    const amount = Number(transaction.amount);

    // 🔥 STEP 3: REVERSE EFFECT
    if (transaction.type === "income") {
      finance.income -= amount;
      finance.balance -= amount;
    } else {
      finance.expenses -= amount;
      finance.balance += amount;
    }

    await finance.save();

    // 🔥 STEP 4: DELETE TRANSACTION
    await TransactionModel.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Transaction deleted successfully",
    });

  } catch (error) {
    console.error("Error deleting transaction:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while deleting the transaction",
    });
  }
};