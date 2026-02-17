import z from "zod";

const createOrderItemDtoSchema = z.object({
  productId: z.string(),
  quantity: z.number(),
});

const createOrderDtoSchema = z.object({
  body: z.object({
    items: z.array(createOrderItemDtoSchema),
  }),
});


const OrderStatus = z.enum(["PENDING", "SHIPPED", "DELIVERED", "CANCELLED"]);

const updateOrderDtoSchema = z.object({
    body: z.object({
        items: z.array(createOrderItemDtoSchema),
        status: OrderStatus,
    }),
    params: z.object({
        id: z.uuid("Order ID is required"),
    }),
});

const deleteOrderDtoSchema = z.object({
    params: z.object({
        id: z.uuid("Order ID is required"),
    }),
});

type CreateOrderDto = z.infer<typeof createOrderDtoSchema>;
type CreateOrderItemDto = z.infer<typeof createOrderItemDtoSchema>;
type UpdateOrderDto = z.infer<typeof updateOrderDtoSchema>;
type DeleteOrderDto = z.infer<typeof deleteOrderDtoSchema>;

export { createOrderDtoSchema, createOrderItemDtoSchema, updateOrderDtoSchema, deleteOrderDtoSchema };
export type { CreateOrderDto, CreateOrderItemDto, UpdateOrderDto, DeleteOrderDto };