import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required:true,
    },
    email: {
        type: String,
        required: true,
    },
    password:{
        type: String,
        required:true
    },
    role: {
        type: String,
        enum: ['Admin','Viewer','Analyst'],
    },
    FinanceProfile: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "FinanceProfile",
    },
    Transactions: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Transaction",
        }
    ]
})

const userModel = new mongoose.model("user", UserSchema)
export default userModel