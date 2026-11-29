
import { Expense } from "../models/expenseModels.js";

const categoryMap = {
    vegetables: "Vegetables",
    ration: "Ration",
    dailyGoods: "Daily Goods",
    otherEssentials: "Other Essentials",
};

export const createExpenses = async (req, res) => {
    try {
        const { date, ...categories } = req.body;

        if (!date || Number.isNaN(Date.parse(date))) {
            return res.status(400).json({
                message: "A valid expense date is required",
            });
        }

        const expenses = [];

        for (const [categoryKey, items] of Object.entries(categories)) {
            const category = categoryMap[categoryKey];

            if (!category || !items || typeof items !== "object" || Array.isArray(items)) {
                return res.status(400).json({
                    message: `Invalid category: ${categoryKey}`,
                });
            }

            for (const [item, amount] of Object.entries(items)) {
                if (amount === undefined || amount === null || amount === 0) {
                    continue;
                }

                if (!Number.isFinite(amount) || amount < 0) {
                    return res.status(400).json({
                        message: `Invalid amount for ${item}`,
                    });
                }

                expenses.push({
                    category,
                    item,
                    amount,
                    expenseDate: new Date(date),
                });
            }
        }

        if (expenses.length === 0) {
            return res.status(400).json({
                message: "Enter at least one expense",
            });
        }

        const savedExpenses = await Expense.insertMany(expenses);

        return res.status(201).json({
            message: "Expenses saved successfully",
            count: savedExpenses.length,
            expenses: savedExpenses,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to save expenses",
            error: error.message,
        });
    }
};

export const getExpenses = async (req, res) => {
    try {
        const expenses = await Expense.find().sort({
            expenseDate: -1,
            createdAt: -1,
        });

        return res.status(200).json(expenses);
    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch expenses",
            error: error.message,
        });
    }
};
