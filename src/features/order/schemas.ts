import { z } from "zod";

export const createOrderSchema = z.object({
  gameId: z.string().uuid(),
  productId: z.string().uuid(),
  playerId: z.string().min(1, "Player ID is required"),
  serverId: z.string().optional(),
});
