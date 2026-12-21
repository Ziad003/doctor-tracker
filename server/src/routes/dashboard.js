import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { Doctor } from "../models/Doctor.js";
import { Patient } from "../models/Patient.js";

const router = Router();
router.use(authenticate);

router.get("/", async (_request, response, next) => {
  try {
    const [totalDoctors, totalPatients, patientsPerDoctor, admissionsByMonth] = await Promise.all([
      Doctor.countDocuments(),
      Patient.countDocuments(),
      Patient.aggregate([{ $group: { _id: "$doctor", total: { $sum: 1 } } }, { $lookup: { from: "doctors", localField: "_id", foreignField: "_id", as: "doctor" } }, { $unwind: "$doctor" }, { $project: { _id: 0, doctorId: "$_id", name: "$doctor.name", total: 1 } }, { $sort: { total: -1, name: 1 } }]),
      Patient.aggregate([{ $group: { _id: { year: { $year: "$admittedAt" }, month: { $month: "$admittedAt" } }, total: { $sum: 1 } } }, { $sort: { "_id.year": 1, "_id.month": 1 } }, { $project: { _id: 0, date: { $dateToString: { format: "%Y-%m", date: { $dateFromParts: { year: "$_id.year", month: "$_id.month" } } } }, total: 1 } }]),
    ]);
    return response.json({ totals: { doctors: totalDoctors, patients: totalPatients }, patientsPerDoctor, admissionsByMonth });
  } catch (error) { return next(error); }
});

export default router;
