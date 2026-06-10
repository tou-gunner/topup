export type GameStatus = "ACTIVE" | "INACTIVE";

export type Game = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  banner: string | null;
  provider: string;
  status: GameStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type GameProduct = {
  id: string;
  gameId: string;
  name: string;
  denomination: string;
  price: number; // stored as cents
  providerProductId: string;
  status: GameStatus;
  createdAt: Date;
  updatedAt: Date;
};
