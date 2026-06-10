export type AdminRole = "ADMIN" | "SUPER_ADMIN";

export type AdminUser = {
  id: string;
  email: string;
  role: AdminRole;
  createdAt: Date;
  updatedAt: Date;
};

export type AdminSession = {
  userId: string;
  email: string;
  role: AdminRole;
};
