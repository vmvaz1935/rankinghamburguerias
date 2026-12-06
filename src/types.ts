export type Category = "hamburgueria" | "restaurante" | "fastfood";

export type ValueStatus = "good" | "fair" | "expensive";

export interface BurgerPlace {
  r: number; // rank
  n: string; // name
  p: number; // price
  c: Category;
  status?: ValueStatus;
  valueScore?: number;
}

export interface ChartPoint {
  x: number;
  y: number;
  raw: BurgerPlace;
}
