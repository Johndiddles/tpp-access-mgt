import { prisma } from "../lib/prisma";

export async function _getProducts() {
  const products = await prisma.product.findMany();
  return products;
}

export async function _createProduct(name: string, category: string) {
  const product = await prisma.product.create({
    data: { name, category },
  });
  return product;
}
