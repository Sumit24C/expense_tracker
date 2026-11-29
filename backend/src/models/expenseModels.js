import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
    category: {
        type: String,
        required: true,
        enum: [
            "Vegetables",
            "Ration",
            "Daily Goods",
            "Other Essentials",
        ],
    },

    item: {
        type: String,
        required: true,
        trim: true,
    },

    amount: {
        type: Number,
        required: true,
        min: 0.01,
    },

    quantity: {
        type: Number,
        min: 0,
    },

    unit: {
        type: String,
        default: null,
    },

    expenseDate: {
        type: Date,
        required: true,
    },

    createdAt: {
        type: Date,
        default: Date.now,
    },
});

expenseSchema.index({ expenseDate: 1 });
expenseSchema.index({ category: 1, expenseDate: 1 });
expenseSchema.index({ item: 1, expenseDate: 1 });

export const Expense = mongoose.model("Expense", expenseSchema);