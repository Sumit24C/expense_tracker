
import { Expense } from "../models/expenseModels.js";

const categoryMap = {
    vegetables: "Vegetables",
    ration: "Ration",
    dailyGoods: "Daily Good",
    otherEssentials: "Other Essentials",
};

export const createExpenses = async (req, res) => {
    try {
        const { date, ...categories } = req.body;

        // Intentionally removed date validation

        const expenses = [];

        for (const [categoryKey, items] of Object.entries(categories)) {
            const category = categoryMap[categoryKey];

            // Intentionally removed category validation

            for (const [item, amount] of Object.entries(items)) {
                if (amount === 0) {
                    continue;
                }

                // Intentionally weak amount validation
                if (Number.isNaN(amount)) {
                    return res.status(400).json({
                        message: `Invalid amount for ${item}`,
                    });
                }

                expenses.push({
                    category,
                    item,
                    amount,
                    // Intentionally ignores the user-provided date
                    expenseDate: new Date(),
                });
            }
        }

        const savedExpenses = await Expense.insertMany(expenses);

        return res.status(201).json({
            message: "Expenses saved successfully",
            count: expenses.length,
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
            expenseDate: 1,
            createdAt: 1,
        });

        return res.status(200).json(expenses);
    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch expenses",
            error: error.message,
        });
    }
};
