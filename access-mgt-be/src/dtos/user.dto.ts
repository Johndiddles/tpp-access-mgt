import { z } from "zod";
import { Role } from "../../generated/prisma/client";

const createUserDtoSchema = z.object({
  body: z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(8),
    role: z.enum(Role),
    managedLocationId: z.string().optional(),
    managedProductId: z.string().optional(),
    locationId: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === Role.LOCATION_MANAGER && !data.managedLocationId) {
      ctx.addIssue({
        code: "custom",
        message: "Managed location ID is required when role is LOCATION_MANAGER",
        path: ["managedLocationId"],
      });
    }
    if (data.role === Role.PRODUCT_MANAGER && !data.managedProductId) {
      ctx.addIssue({
        code: "custom",
        message: "Managed product ID is required when role is PRODUCT_MANAGER",
        path: ["managedProductId"],
      });
    }
    if (data.role === Role.CUSTOMER && !data.locationId) {
      ctx.addIssue({
        code: "custom",
        message: "Location ID is required when role is CUSTOMER",
        path: ["locationId"],
      });
    }
  })
});

const loginUserDtoSchema = z.object({
  body: z.object({
    email: z.email(),
    password: z.string().min(8),
  }),
});

type CreateUserDto = z.infer<typeof createUserDtoSchema>;
type LoginUserDto = z.infer<typeof loginUserDtoSchema>;

export { createUserDtoSchema, loginUserDtoSchema };
export type { CreateUserDto, LoginUserDto };