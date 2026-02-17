import { Prisma, Role } from "../../generated/prisma/client";
import { CreateOrderDto } from "../dtos/order.dto";
import { prisma } from "../lib/prisma";
import { AuthUser } from "../types/user";

const buildOrderQuery = (user: AuthUser) => {
    const query: Prisma.OrderWhereInput = {};
    const locationIds = [user.managedLocationId!, user.locationId!].filter(Boolean) as string[];
    if (user.role === Role.LOCATION_MANAGER) {
        query.locationId = {
            in: locationIds,
        }
    }
    if (user.role === Role.PRODUCT_MANAGER) {
        query.items = {
            some: {
                productId: user.managedProductId!,
            }
        }
    }

    if (user.role === Role.CUSTOMER) {
        query.customerId = user.id;
    }
    return query;
}

export async function _getOrders(user: AuthUser) {
    const query = buildOrderQuery(user);
    const orders = await prisma.order.findMany({
        include: {
            items: true,
        },
        where: query,
    });
    return orders;
}

export async function _createOrder(user: AuthUser, orderDetails: CreateOrderDto['body']) {
    const order = await prisma.order.create({
        data: {
            customerId: user.id,
            locationId: user.locationId!,
            items: {
                create: orderDetails.items.map(item => ({
                    productId: item.productId,
                    quantity: item.quantity,
                })),
            },
        },
    });
    return order;
}