"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import { prisma } from "@/shared/lib/prisma";
import { uploadToS3, deleteFromS3, getKeyFromUrl } from "@/shared/lib/s3";
import { getSession } from "@/shared/lib/session";
import { gameSchema, gameProductSchema } from "./schemas";

// ─── Helpers ────────────────────────────────────────

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];

async function uploadImage(
  file: File,
  folder: string,
): Promise<string> {
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("ຂະໜາດຮູບຕ້ອງບໍ່ເກີນ 2MB");
  }
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("ຮັບສະເພາະ JPEG, PNG, WebP ແລະ SVG");
  }
  const ext =
    file.type === "image/png" ? ".png"
    : file.type === "image/webp" ? ".webp"
    : file.type === "image/svg+xml" ? ".svg"
    : ".jpg";
  const key = `${folder}/${crypto.randomUUID()}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  return uploadToS3(buffer, key, file.type);
}

async function deleteImageIfExists(url: string | null | undefined) {
  if (!url) return;
  const key = getKeyFromUrl(url);
  if (key) await deleteFromS3(key).catch(() => {});
}

export type GameActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

// ─── Game CRUD ──────────────────────────────────────

export async function createGame(
  _prev: GameActionState,
  formData: FormData,
): Promise<GameActionState> {
  const session = await getSession();
  if (!session) return { error: "ບໍ່ໄດ້ເຂົ້າສູ່ລະບົບ" };

  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    icon: null,
    banner: null,
    provider: formData.get("provider") || "codashop",
    status: formData.get("status") || "ACTIVE",
  };

  const parsed = gameSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  // Check slug uniqueness
  const existing = await prisma.game.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) {
    return { fieldErrors: { slug: ["Slug ນີ້ມີແລ້ວ"] } };
  }

  // Upload images
  let iconUrl: string | null = null;
  let bannerUrl: string | null = null;

  try {
    const iconFile = formData.get("iconFile") as File | null;
    if (iconFile && iconFile.size > 0) {
      iconUrl = await uploadImage(iconFile, "games/icons");
    }
    const bannerFile = formData.get("bannerFile") as File | null;
    if (bannerFile && bannerFile.size > 0) {
      bannerUrl = await uploadImage(bannerFile, "games/banners");
    }
  } catch (e) {
    return { error: (e as Error).message };
  }

  const game = await prisma.game.create({
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
      icon: iconUrl,
      banner: bannerUrl,
      provider: parsed.data.provider,
      status: parsed.data.status,
    },
  });

  revalidatePath("/admin/games");
  revalidatePath("/");
  redirect(`/admin/games/${game.id}/products`);
}

export async function updateGame(
  _prev: GameActionState,
  formData: FormData,
): Promise<GameActionState> {
  const session = await getSession();
  if (!session) return { error: "ບໍ່ໄດ້ເຂົ້າສູ່ລະບົບ" };

  const gameId = formData.get("gameId") as string;
  if (!gameId) return { error: "ບໍ່ພົບເກມ" };

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) return { error: "ບໍ່ພົບເກມ" };

  const raw = {
    name: formData.get("name"),
    slug: formData.get("slug"),
    icon: null,
    banner: null,
    provider: formData.get("provider") || "codashop",
    status: formData.get("status") || "ACTIVE",
  };

  const parsed = gameSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  // Check slug uniqueness (exclude current game)
  const existing = await prisma.game.findFirst({
    where: { slug: parsed.data.slug, id: { not: gameId } },
  });
  if (existing) {
    return { fieldErrors: { slug: ["Slug ນີ້ມີແລ້ວ"] } };
  }

  // Upload new images if provided
  let iconUrl = game.icon;
  let bannerUrl = game.banner;

  try {
    const iconFile = formData.get("iconFile") as File | null;
    if (iconFile && iconFile.size > 0) {
      iconUrl = await uploadImage(iconFile, "games/icons");
      await deleteImageIfExists(game.icon);
    }
    const bannerFile = formData.get("bannerFile") as File | null;
    if (bannerFile && bannerFile.size > 0) {
      bannerUrl = await uploadImage(bannerFile, "games/banners");
      await deleteImageIfExists(game.banner);
    }
  } catch (e) {
    return { error: (e as Error).message };
  }

  await prisma.game.update({
    where: { id: gameId },
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
      icon: iconUrl,
      banner: bannerUrl,
      provider: parsed.data.provider,
      status: parsed.data.status,
    },
  });

  revalidatePath("/admin/games");
  revalidatePath(`/admin/games/${gameId}`);
  revalidatePath("/");
  redirect("/admin/games");
}

export async function deleteGame(
  formData: FormData,
): Promise<void> {
  const session = await getSession();
  if (!session) return;

  const gameId = formData.get("gameId") as string;
  if (!gameId) return;

  const game = await prisma.game.findUnique({ where: { id: gameId } });
  if (!game) return;

  // Check for existing orders
  const orderCount = await prisma.order.count({ where: { gameId } });
  if (orderCount > 0) {
    // Can't delete — has orders. Deactivate instead.
    await prisma.game.update({
      where: { id: gameId },
      data: { status: "INACTIVE" },
    });
  } else {
    await deleteImageIfExists(game.icon);
    await deleteImageIfExists(game.banner);
    await prisma.game.delete({ where: { id: gameId } });
  }

  revalidatePath("/admin/games");
  revalidatePath("/");
  redirect("/admin/games");
}

// ─── Product CRUD ───────────────────────────────────

export type ProductActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function createProduct(
  _prev: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const session = await getSession();
  if (!session) return { error: "ບໍ່ໄດ້ເຂົ້າສູ່ລະບົບ" };

  const gameId = formData.get("gameId") as string;
  const priceRaw = formData.get("price");

  const raw = {
    gameId,
    name: formData.get("name"),
    denomination: formData.get("denomination"),
    price: priceRaw ? Math.round(Number(priceRaw) * 100) : 0,
    providerProductId: formData.get("providerProductId"),
    status: formData.get("status") || "ACTIVE",
  };

  const parsed = gameProductSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  // Get max sortOrder
  const maxSort = await prisma.gameProduct.aggregate({
    where: { gameId },
    _max: { sortOrder: true },
  });

  await prisma.gameProduct.create({
    data: {
      ...parsed.data,
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
    },
  });

  revalidatePath(`/admin/games/${gameId}/products`);
  revalidatePath("/");
  redirect(`/admin/games/${gameId}/products`);
}

export async function updateProduct(
  _prev: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  const session = await getSession();
  if (!session) return { error: "ບໍ່ໄດ້ເຂົ້າສູ່ລະບົບ" };

  const productId = formData.get("productId") as string;
  const gameId = formData.get("gameId") as string;
  if (!productId || !gameId) return { error: "ຂໍ້ມູນບໍ່ຖືກຕ້ອງ" };

  const priceRaw = formData.get("price");

  const raw = {
    gameId,
    name: formData.get("name"),
    denomination: formData.get("denomination"),
    price: priceRaw ? Math.round(Number(priceRaw) * 100) : 0,
    providerProductId: formData.get("providerProductId"),
    status: formData.get("status") || "ACTIVE",
  };

  const parsed = gameProductSchema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  await prisma.gameProduct.update({
    where: { id: productId },
    data: {
      name: parsed.data.name,
      denomination: parsed.data.denomination,
      price: parsed.data.price,
      providerProductId: parsed.data.providerProductId,
      status: parsed.data.status,
    },
  });

  revalidatePath(`/admin/games/${gameId}/products`);
  revalidatePath("/");
  redirect(`/admin/games/${gameId}/products`);
}

export async function deleteProduct(
  formData: FormData,
): Promise<void> {
  const session = await getSession();
  if (!session) return;

  const productId = formData.get("productId") as string;
  const gameId = formData.get("gameId") as string;
  if (!productId || !gameId) return;

  // Check for existing orders
  const orderCount = await prisma.order.count({ where: { productId } });
  if (orderCount > 0) {
    await prisma.gameProduct.update({
      where: { id: productId },
      data: { status: "INACTIVE" },
    });
  } else {
    await prisma.gameProduct.delete({ where: { id: productId } });
  }

  revalidatePath(`/admin/games/${gameId}/products`);
  revalidatePath("/");
  redirect(`/admin/games/${gameId}/products`);
}
