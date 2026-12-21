import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: null },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    condition: { type: String, required: true, trim: true, maxlength: 140 },
    dateOfBirth: { type: Date, required: true },
    admittedAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

patientSchema.index({ doctor: 1, admittedAt: -1 });
patientSchema.index({ condition: 1, admittedAt: -1 });
patientSchema.index({ name: 1 });

export const Patient = mongoose.model("Patient", patientSchema);
