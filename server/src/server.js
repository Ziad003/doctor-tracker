import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { connectDatabase } from "./config/database.js";
import authRouter from "./routes/auth.js";
import dashboardRouter from "./routes/dashboard.js";
import doctorsRouter from "./routes/doctors.js";
import patientsRouter from "./routes/patients.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

app.get("/api/health", (_request, response) => {
  response.status(200).json({ status: "ok", service: "doctor-tracker-api" });
});

app.use("/api/auth", authRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/doctors", doctorsRouter);
app.use("/api/patients", patientsRouter);

app.use((_request, response) => {
  response.status(404).json({ message: "Route not found" });
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ message: "An unexpected error occurred" });
});

connectDatabase()
  .then(() => app.listen(port, () => console.log(`Doctor Tracker API listening on port ${port}`)))
  .catch((error) => {
    console.error("Could not start Doctor Tracker API", error.message);
    process.exit(1);
  });
