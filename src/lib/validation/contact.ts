import { z } from "zod";

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Merci d’indiquer votre nom.").max(120, "Nom trop long."),
  phone: z
    .string()
    .trim()
    .min(6, "Numéro de téléphone invalide.")
    .max(30, "Numéro de téléphone invalide.")
    .regex(/^[+()\d\s.-]+$/, "Numéro de téléphone invalide.")
    .refine((v) => v.replace(/\D/g, "").length >= 6, "Numéro de téléphone invalide."),
  email: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || z.email().safeParse(v).success, "Adresse e-mail invalide.")
    .optional()
    .default(""),
  subject: z.string().trim().min(2, "Merci de préciser l’objet.").max(160, "Objet trop long."),
  message: z.string().trim().min(5, "Votre message est un peu court.").max(4000, "Message trop long (4000 caractères max)."),
  productId: z.union([z.guid(), z.literal("")]).optional().default(""),
  // Anti-spam: honeypot (must stay empty) and form display timestamp.
  website: z.string().max(0).optional().default(""),
  startedAt: z.coerce.number().optional(),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactValues = z.output<typeof contactSchema>;

export const CONTACT_SUBJECTS = [
  "Demande d’information produit",
  "Prise de rendez-vous",
  "Conseil en verres",
  "Service après-vente",
  "Autre demande",
] as const;

export type ContactResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Partial<Record<keyof ContactValues, string>> };
