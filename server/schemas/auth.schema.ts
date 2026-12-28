// Packages
import { z } from "zod";

const newPassword = z
  .string("Şifrəni daxil edin")
  .min(6, "Şifrə ən az 6 simvoldan ibarət olmalıdır");

const name = z.string("Adınızı daxil edin").trim().min(1, "Adınızı daxil edin");

export const registerSchema = z.object({
  name,
  email: z.email("Email ünvanı yanlışdır"),
  password: newPassword,
});

// Login and reset accept any text, so accounts created before these rules
// keep working.
export const loginSchema = z.object({
  email: z.string("Email daxil edin"),
  password: z.string("Şifrəni daxil edin"),
});

export const forgotPasswordSchema = z.object({
  email: z.string("Email daxil edin"),
});

export const resetPasswordSchema = z.object({ password: newPassword });

export const updateProfileSchema = z.object({
  name: name.optional(),
  phone: z.string("Telefon yanlışdır").trim().optional(),
  address: z.string("Ünvan yanlışdır").trim().optional(),
  password: newPassword.optional(),
  currentPassword: z.string("Cari şifrəni daxil edin").optional(),
});
