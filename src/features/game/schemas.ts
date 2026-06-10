import { z } from "zod";

export const gameSchema = z.object({
  name: z.string().min(1, "Game name is required"),
  slug: z.string().min(1, "Slug is required"),
  icon: z.string().nullable(),
  banner: z.string().nullable(),
  provider: z.string().default("codashop"),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
});

export const gameProductSchema = z.object({
  gameId: z.string().uuid(),
  name: z.string().min(1, "Product name is required"),
  denomination: z.string().min(1, "Denomination is required"),
  price: z.number().int().positive("Price must be positive"),
  providerProductId: z.string().min(1, "Provider product ID is required"),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
});
