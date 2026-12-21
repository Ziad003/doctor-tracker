import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { authenticate } from "../middleware/authenticate.js";
import { Doctor } from "../models/Doctor.js";
import { Patient } from "../models/Patient.js";
import { pageResponse, pagination } from "../utils/query.js";

const router = Router();
const patientSchema = z.object({
  doctor: z.string().refine(mongoose.isValidObjectId, "Invalid doctor id"), name: z.string().trim().min(2).max(120), email: z.email().nullable().optional(), phone: z.string().trim().min(6).max(30), condition: z.string().trim().min(2).max(140), dateOfBirth: z.coerce.date(), admittedAt: z.coerce.date().optional(),
});

router.use(authenticate);

router.get("/", async (request, response, next) => {
  try {
    const { page, limit, skip } = pagination(request.query);
    const filter = {};
    if (request.query.doctor && mongoose.isValidObjectId(request.query.doctor)) filter.doctor = request.query.doctor;
    if (request.query.condition) filter.condition = request.query.condition;
    if (request.query.search) filter.$or = ["name", "email", "condition", "phone"].map((field) => ({ [field]: { $regex: request.query.search, $options: "i" } }));
    if (request.query.from || request.query.to) {
      filter.admittedAt = {};
      if (request.query.from) filter.admittedAt.$gte = new Date(request.query.from);
      if (request.query.to) filter.admittedAt.$lte = new Date(`${request.query.to}T23:59:59.999Z`);
    }
    const [items, total] = await Promise.all([Patient.find(filter).populate("doctor", "name specialization").sort({ admittedAt: -1 }).skip(skip).limit(limit).lean(), Patient.countDocuments(filter)]);
    return response.json(pageResponse(items, total, { page, limit }));
  } catch (error) { return next(error); }
});

router.post("/", async (request, response, next) => {
  try {
    const input = patientSchema.parse(request.body);
    if (!(await Doctor.exists({ _id: input.doctor }))) return response.status(400).json({ message: "Assigned doctor does not exist" });
    const patient = await Patient.create({ ...input, createdBy: request.user.id });
    return response.status(201).json({ patient });
  } catch (error) {
    if (error instanceof z.ZodError) return response.status(400).json({ message: "Invalid patient data", issues: error.issues });
    return next(error);
  }
});

router.patch("/:patientId", async (request, response, next) => {
  try {
    const update = patientSchema.partial().parse(request.body);
    if (update.doctor && !(await Doctor.exists({ _id: update.doctor }))) return response.status(400).json({ message: "Assigned doctor does not exist" });
    const patient = await Patient.findByIdAndUpdate(request.params.patientId, update, { new: true, runValidators: true });
    if (!patient) return response.status(404).json({ message: "Patient not found" });
    return response.json({ patient });
  } catch (error) {
    if (error instanceof z.ZodError) return response.status(400).json({ message: "Invalid patient data", issues: error.issues });
    return next(error);
  }
});

router.delete("/:patientId", async (request, response, next) => {
  try {
    const patient = await Patient.findByIdAndDelete(request.params.patientId);
    if (!patient) return response.status(404).json({ message: "Patient not found" });
    return response.status(204).end();
  } catch (error) { return next(error); }
});

export default router;
