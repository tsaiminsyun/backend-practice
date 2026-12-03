import { date } from "zod";
import { prisma } from "../lib/prisma.js";

export async function createOrder(productId: number, quantity: number) {
  if (
    !Number.isInteger(productId) ||
    productId <= 0 ||
    !Number.isInteger(quantity) ||
    quantity <= 0
  ) {
    throw new Error("Invalid order input");
  }

  return prisma.$transaction(async (tx) => {
    const result = await tx.product.updateMany({
      where: {
        id: productId,
        stock: {
          gte: quantity,
        },
      },
      data: {
        stock: {
          decrement: quantity,
        },
      },
    });

    if (result.count === 0) {
      throw new Error("Product not found or insufficient stock");
    }

    return tx.order.create({
      data: {
        productId,
        quantity,
      },
    });
  });
}
