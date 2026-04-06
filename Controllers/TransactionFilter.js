import TransactionModel from "../Models/Transaction.js";

export const getFilteredTransactions = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Please login again",
      });
    }

    const {
      type,
      category,
      minAmount,
      maxAmount,
      page,
      limit,
      startDate,
      endDate,
      lastDays,
    } = req.query;

    // 🔥 Pagination
    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Number(limit) || 5);

    let filter = {
      user: user.id,
    };

    // ✅ Type filter
    if (type) {
      filter.type = type;
    }

    // ✅ Category filter
    if (category) {
      filter.category = category;
    }

    // ✅ Amount filter
    if (minAmount || maxAmount) {
      filter.amount = {};

      if (minAmount) {
        filter.amount.$gte = Number(minAmount);
      }

      if (maxAmount) {
        filter.amount.$lte = Number(maxAmount);
      }
      }
      
    if (lastDays) {
      const days = Number(lastDays);
      const date = new Date();
      date.setDate(date.getDate() - days);
      filter.createdAt = { $gte: date };
      }
      
    // 🔥 ✅ Date filter
    if (startDate || endDate) {
      filter.createdAt = {};

      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }

      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    // 🔥 Total count
    const total = await TransactionModel.countDocuments(filter);


    // 🔥 Fetch data
    const transactions = await TransactionModel.find(filter)
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total,
      page: pageNumber,
      pages: Math.ceil(total / pageSize),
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
