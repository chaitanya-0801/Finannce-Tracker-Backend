import mongoose from 'mongoose'

const TransactionSchema = new mongoose.Schema({
    amount: {
        type: Number,
        required: true,
    },
    date: {
        type: Date,
        default:Date.now
    },
    note: {
        type: String,
    },
    type: {
        type: String,
        enum: ['income', "expense"],
        required:true,
    },
    category: {
        type: String,
        required:true
    },
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"user"
    }
},
    {
        timestamps: true,
    }
)

const TransactionModel = new mongoose.model("Transaction", TransactionSchema)
export default TransactionModel
