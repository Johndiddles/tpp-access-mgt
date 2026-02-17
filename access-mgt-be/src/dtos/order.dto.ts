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

type CreateOrderDto = z.infer<typeof createOrderDtoSchema>;

type CreateOrderItemDto = z.infer<typeof createOrderItemDtoSchema>;

export { createOrderDtoSchema, createOrderItemDtoSchema };
export type { CreateOrderDto, CreateOrderItemDto };