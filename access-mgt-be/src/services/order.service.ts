import { Prisma, Role } from "../../generated/prisma/client";
import { CreateOrderDto, UpdateOrderDto } from "../dtos/order.dto";
import { prisma } from "../lib/prisma";
import { AuthUser } from "../types/user";

const buildOrderQuery = (user: AuthUser) => {
  const query: Prisma.OrderWhereInput = {};
  const locationIds = [user.managedLocationId!, user.locationId!].filter(
    Boolean,
  ) as string[];
  if (user.role === Role.LOCATION_MANAGER) {
    query.locationId = {
      in: locationIds,
    };
  }
  if (user.role === Role.PRODUCT_MANAGER) {
    query.items = {
      some: {
        productId: user.managedProductId!,
      },
    };
  }

  if (user.role === Role.CUSTOMER) {
    query.customerId = user.id;
  }
  return query;
};

export async function _getOrders(user: AuthUser) {
  const query = buildOrderQuery(user);
  const orders = await prisma.order.findMany({
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              category: true,
            },
          },
        },
      },
      customer: {
        select: {
          id: true,
          email: true,
        },
      },
      location: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    where: query,
  });
  return orders;
}

export async function _getOrderById(id: string) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
    },
  });
  return order;
}

export async function _createOrder(
  user: AuthUser,
  orderDetails: CreateOrderDto["body"],
) {
  const order = await prisma.order.create({
    data: {
      customerId: user.id,
      locationId: user.locationId!,
      items: {
        create: orderDetails.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      },
    },
  });
  return order;
}

export async function _updateOrder(
  orderId: string,
  orderDetails: UpdateOrderDto["body"],
) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: {
      items: {
        deleteMany: {},
        create: orderDetails.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      },
      status: orderDetails.status,
    },
  });
  return order;
}

export async function _deleteOrder(orderId: string) {
  const order = await prisma.order.delete({
    where: { id: orderId },
  });
  return order;
}
