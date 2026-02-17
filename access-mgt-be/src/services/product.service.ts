import { prisma } from "../lib/prisma";

export async function _getProducts() {
    const products = await prisma.product.findMany();
    return products;
}