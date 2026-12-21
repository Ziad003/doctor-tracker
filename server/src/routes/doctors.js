import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { authenticate } from "../middleware/authenticate.js";
import { Doctor } from "../models/Doctor.js";
import { Patient } from "../models/Patient.js";
import { pageResponse, pagination } from "../utils/query.js";

const router = Router();
const doctorSchema = z.object({
  name: z.string().trim().min(2).max(120),
  specialization: z.string().trim().min(2).max(100),
  hospital: z.string().trim().min(2).max(140),
  phone: z.string().trim().min(6).max(30),
  email: z.email(),
});

router.use(authenticate);

router.get("/", async (request, response, next) => {
  try {
    const { page, limit, skip } = pagination(request.query);
    const filter = {};
    if (request.query.search) filter.$or = ["name", "email", "hospital", "specialization"].map((field) => ({ [field]: { $regex: request.query.search, $options: "i" } }));
    if (request.query.specialization) filter.specialization = request.query.specialization;
    if (request.query.hospital) filter.hospital = request.query.hospital;
    if (request.query.from || request.query.to) {
      filter.createdAt = {};
      if (request.query.from) filter.createdAt.$gte = new Date(request.query.from);
      if (request.query.to) filter.createdAt.$lte = new Date(`${request.query.to}T23:59:59.999Z`);
    }
    const [items, total] = await Promise.all([Doctor.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Doctor.countDocuments(filter)]);
    return response.json(pageResponse(items, total, { page, limit }));
  } catch (error) { return next(error); }
});

router.post("/", async (request, response, next) => {
  try {
    const doctor = await Doctor.create({ ...doctorSchema.parse(request.body), createdBy: request.user.id });
    return response.status(201).json({ doctor });
  } catch (error) {
    if (error instanceof z.ZodError) return response.status(400).json({ message: "Invalid doctor data", issues: error.issues });
    if (error?.code === 11000) return response.status(409).json({ message: "A doctor already uses this email" });
    return next(error);
  }
});

router.get("/:doctorId/patients", async (request, response, next) => {
  try {
    if (!mongoose.isValidObjectId(request.params.doctorId)) return response.status(400).json({ message: "Invalid doctor id" });
    const { page, limit, skip } = pagination(request.query);
    const filter = { doctor: request.params.doctorId };
    if (request.query.search) filter.$or = ["name", "email", "condition"].map((field) => ({ [field]: { $regex: request.query.search, $options: "i" } }));
    const [items, total] = await Promise.all([Patient.find(filter).sort({ admittedAt: -1 }).skip(skip).limit(limit).lean(), Patient.countDocuments(filter)]);
    return response.json(pageResponse(items, total, { page, limit }));
  } catch (error) { return next(error); }
});

router.patch("/:doctorId", async (request, response, next) => {
  try {
    const update = doctorSchema.partial().parse(request.body);
    const doctor = await Doctor.findByIdAndUpdate(request.params.doctorId, update, { new: true, runValidators: true });
    if (!doctor) return response.status(404).json({ message: "Doctor not found" });
    return response.json({ doctor });
  } catch (error) {
    if (error instanceof z.ZodError) return response.status(400).json({ message: "Invalid doctor data", issues: error.issues });
    return next(error);
  }
});

router.delete("/:doctorId", async (request, response, next) => {
  try {
    const doctor = await Doctor.findById(request.params.doctorId);
    if (!doctor) return response.status(404).json({ message: "Doctor not found" });
    const patientCount = await Patient.countDocuments({ doctor: doctor.id });
    if (patientCount) return response.status(409).json({ message: "Reassign or remove the doctor's patients before deleting this doctor" });
    await doctor.deleteOne();
    return response.status(204).end();
  } catch (error) { return next(error); }
});

export default router;
