import { z } from "zod";
const email = z.string().trim().toLowerCase().max(255).pipe(z.email());
const password = z
  .string()
  .min(1)
  .refine((s) => Buffer.byteLength(s) <= 72, "Maximum 72 bytes");
export const login = z.strictObject({
  email,
  password,
  rememberMe: z.boolean().optional(),
});
export const phone = z
  .string()
  .trim()
  .regex(/^\+?[1-9]\d{7,14}$/);
export const birth = z.iso
  .date()
  .refine(
    (d) => d >= "1900-01-01" && d < new Date().toISOString().slice(0, 10),
    "Invalid birth date",
  );
const code = z
  .string()
  .trim()
  .min(1)
  .max(60)
  .regex(/^[\p{L}\d ._/-]+$/u);
export const register = z.strictObject({
  fullName: z.string().trim().min(2).max(255),
  email,
  password: password.refine(
    (p) => p.trim().length >= 10,
    "Use at least 10 characters",
  ),
  role: z.literal("student").optional(),
  mobileNumber: phone.optional(),
  universityRegistrationNumber: code.optional(),
  rollNumber: code.optional(),
  dateOfBirth: birth.optional(),
  address: z.string().trim().min(1).max(1000).optional(),
  gender: z.string().trim().min(1).max(40).optional(),
  departmentId: z.uuid().optional(),
  academicYearId: z.uuid().optional(),
  semesterId: z.uuid().optional(),
  divisionId: z.uuid().optional(),
});
