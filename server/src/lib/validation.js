import { z } from "zod";

export const nameSchema = z
  .string()
  .trim()
  .min(20, "Name must contain at least 20 characters")
  .max(60, "Name must contain at most 60 characters");

export const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address")
  .max(255)
  .transform((value) => value.toLowerCase());

export const addressSchema = z
  .string()
  .trim()
  .max(400, "Address must contain at most 400 characters");

export const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .max(16, "Password must contain at most 16 characters")
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[^A-Za-z0-9]/, "Password must include a special character");

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const adminUserSchema = registerSchema.extend({
  role: z.enum(["ADMIN", "USER", "OWNER"]),
});

export const storeSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema.min(1, "Address is required"),
  ownerId: z.coerce.number().int().positive().nullable().optional(),
});

export const passwordUpdateSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema,
});

export const ratingSchema = z.object({
  score: z.coerce.number().int().min(1).max(5),
});

export function validate(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    return {
      error: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    };
  }
  return { data: result.data };
}
