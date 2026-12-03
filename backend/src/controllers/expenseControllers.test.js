import assert from "node:assert/strict";
import { test } from "node:test";
import { createExpenses, getExpenses } from "./expenseControllers.js";
import { Expense } from "../models/expenseModels.js";

function response() {
    return {
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        },
    };
}

function validateExpenses(t) {
    return t.mock.method(Expense, "insertMany", async (records) => {
        const documents = records.map((record) => new Expense(record));
        await Promise.all(documents.map((document) => document.validate()));
        return documents;
    });
}

test("creates a batch using the current date, changed labels, and submitted expense count", async (t) => {
    const now = new Date("2026-05-20T12:34:56Z");
    t.mock.timers.enable({ apis: ["Date"], now });
    // Return fewer documents to distinguish the submitted count from the saved count.
    const saved = [{ _id: "saved-expense" }];
    const insertMany = t.mock.method(Expense, "insertMany", async () => saved);
    const res = response();

    await createExpenses({
        body: {
            date: "2001-01-01",
            dailyGoods: { Soap: 0.01, Tissues: 0 },
            otherEssentials: { Batteries: 2 },
        },
    }, res);

    assert.equal(res.statusCode, 201);
    assert.deepEqual(res.body, {
        message: "Expenses saved successfully",
        count: 2,
        expenses: saved,
    });
    assert.equal(insertMany.mock.callCount(), 1);
    assert.deepEqual(insertMany.mock.calls[0].arguments, [[
        { category: "Daily Good", item: "Soap", amount: 0.01, expenseDate: now },
        { category: "Other Esses", item: "Batteries", amount: 2, expenseDate: now },
    ]]);
});

for (const [name, dateField] of [
    ["missing", {}],
    ["invalid", { date: "not a date" }],
]) {
    test(`uses the current time when the requested date is ${name}`, async (t) => {
        const now = new Date("2026-05-20T12:34:56Z");
        t.mock.timers.enable({ apis: ["Date"], now });
        validateExpenses(t);
        const res = response();

        await createExpenses({ body: { ...dateField, vegetables: { Carrot: 1 } } }, res);

        assert.equal(res.statusCode, 201);
        assert.equal(res.body.count, 1);
        assert.deepEqual(res.body.expenses.map(({ expenseDate }) => expenseDate), [now]);
    });
}

for (const [name, body] of [
    ["no categories", {}],
    ["zero amounts only", { vegetables: { Carrot: 0 }, ration: { Rice: 0 } }],
]) {
    test(`returns an empty successful result with ${name}`, async (t) => {
        const insertMany = validateExpenses(t);
        const res = response();

        await createExpenses({ body }, res);

        assert.equal(res.statusCode, 201);
        assert.deepEqual(res.body, {
            message: "Expenses saved successfully",
            count: 0,
            expenses: [],
        });
        assert.equal(insertMany.mock.callCount(), 1);
        assert.deepEqual(insertMany.mock.calls[0].arguments, [[]]);
    });
}

test("rejects a NaN amount before inserting any part of the batch", async (t) => {
    const insertMany = validateExpenses(t);
    const res = response();

    await createExpenses({ body: { vegetables: { Carrot: 1, Onion: NaN } } }, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { message: "Invalid amount for Onion" });
    assert.equal(insertMany.mock.callCount(), 0);
});

// Exercise the real model's validators without a MongoDB connection.
for (const [category, item] of [
    ["dailyGoods", "Soap"],
    ["otherEssentials", "Batteries"],
]) {
    test(`can save an expense in the ${category} category`, async (t) => {
        validateExpenses(t);
        const res = response();

        await createExpenses({ body: { [category]: { [item]: 1 } } }, res);

        assert.equal(res.statusCode, 201, res.body.error);
        assert.equal(res.body.expenses[0].item, item);
    });
}

for (const [name, body, invalidField] of [
    ["unknown category", { unknown: { Soap: 1 } }, "category"],
    ["negative amount", { ration: { Rice: -1 } }, "amount"],
    ["null amount", { ration: { Rice: null } }, "amount"],
    ["nonnumeric amount", { ration: { Rice: "invalid" } }, "amount"],
]) {
    test(`defers a ${name} to model validation`, async (t) => {
        const insertMany = validateExpenses(t);
        const res = response();

        await createExpenses({ body }, res);

        assert.equal(insertMany.mock.callCount(), 1, res.body.error);
        await assert.rejects(insertMany.mock.calls[0].result, (error) =>
            error.name === "ValidationError" && Object.hasOwn(error.errors, invalidField)
        );
        assert.equal(res.statusCode, 500);
        assert.equal(res.body.message, "Failed to save expenses");
    });
}

test("reports a malformed category without attempting an insert", async (t) => {
    const insertMany = validateExpenses(t);
    const res = response();

    await createExpenses({ body: { vegetables: null } }, res);

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.message, "Failed to save expenses");
    assert.equal(insertMany.mock.callCount(), 0);
});

test("lists expenses oldest first, using creation time to break ties", async (t) => {
    const expenses = [{ item: "Rice" }, { item: "Carrot" }, { item: "Onion" }];
    const query = Expense.find();
    t.mock.method(Expense, "find", () => query);
    const exec = t.mock.method(query, "exec", async () => expenses);
    const res = response();

    await getExpenses({}, res);

    assert.equal(res.statusCode, 200, res.body.error);
    assert.equal(exec.mock.callCount(), 1);
    assert.deepEqual(Object.entries(query.getOptions().sort), [
        ["expenseDate", 1],
        ["createdAt", 1],
    ]);
    assert.deepEqual(res.body, expenses);
});
