import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import connectDB from "./src/config/db.config.js";
import authRoutes from "./src/routes/authRoutes.js";
import pdfRoutes from "./src/routes/pdfRoutes.js";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

const app = express();
app.use(express.json());
app.use(cors());

app.get("/", (_req, res) => {
  res.send("API is running");
});

app.use("/api/auth", authRoutes);
app.use("/api/pdfs", pdfRoutes);

const PORT = Number(process.env.PORT) || 7000;

await connectDB();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});