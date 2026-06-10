import { z } from "zod";

export const processTopUpSchema = z.object({
  orderId: z.string().uuid(),
});
