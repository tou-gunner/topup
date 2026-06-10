"use server";

import { redirect } from "next/navigation";

export async function trackOrder(formData: FormData) {
  const orderNumber = (formData.get("orderNumber") as string)?.trim();
  if (!orderNumber) return;
  redirect(`/order/${encodeURIComponent(orderNumber)}`);
}
