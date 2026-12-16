import type { ProductItemModel } from "@/features/ProductItem/ProductItem.model";

type StockUnit = Pick<ProductItemModel, "product_template_id" | "status">;

export default function productStock(units: StockUnit[]): Map<number, number> {
  const stock = new Map<number, number>();

  units.forEach((unit) => {
    if (unit.status !== "In stock") return;
    stock.set(
      unit.product_template_id,
      (stock.get(unit.product_template_id) ?? 0) + 1,
    );
  });

  return stock;
}

export function stockOf(stock: Map<number, number>, productId: number): number {
  return stock.get(productId) ?? 0;
}
