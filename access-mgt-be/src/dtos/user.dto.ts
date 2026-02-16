import { z } from "zod";

const createUserDtoSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(8),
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