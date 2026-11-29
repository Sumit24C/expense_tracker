import { Router } from "express";
import {
    createExpenses,
    getExpenses,
} from "../controllers/expenseControllers.js";

const router = Router();

router.post("/", createExpenses);
router.get("/", getExpenses);

export default router;
