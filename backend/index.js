import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./src/config/db.js";

const app = express();

app.use(cors({
    origin: ["http://localhost:5173"]
}));

app.use(express.json());

import expenseRoutes from "./src/routes/expenseRoutes.js";
app.use("/api/expenses", expenseRoutes);

const port = Number(process.env.PORT) || 8080;

connectDB()
    .then(() => {
        const server = app.listen(port, () => {
            console.log(`server listening on ${port}`)
        });
        server.on('error', (error) => {
            console.log('server error: ', error);
        });
    })
    .catch((err) => {
        console.log("MONGO db connection failed", err);
        process.exit(1);
    })