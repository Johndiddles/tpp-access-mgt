import { Prisma, Role, User } from "../../generated/prisma/client";
import { CreateUserDto } from "../dtos/user.dto";
import { prisma } from "../lib/prisma";
import { AuthUser } from "../types/user";
import { signToken } from "../util/jwtUtil";
import { hashPassword, verifyPassword } from "../util/password";

export async function _getUserByEmail(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });
  return user;
}
export async function _getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
  });
  return user;
}
export async function _createUser(userDetails: CreateUserDto["body"]) {
  const hashedPassword = await hashPassword(userDetails.password);

  if (userDetails.role !== Role.ADMIN) {
    if (
      userDetails.role === Role.LOCATION_MANAGER ||
      userDetails.role === Role.CUSTOMER
    ) {
      const locationExists = await prisma.location.findUnique({
        where: {
          id:
            userDetails.role === Role.LOCATION_MANAGER
              ? userDetails.managedLocationId
              : userDetails.locationId,
        },
      });
      if (!locationExists) {
        throw new Error("Location not found");
      }
    }
    if (userDetails.role === Role.PRODUCT_MANAGER) {
      const productExists = await prisma.product.findUnique({
        where: { id: userDetails.managedProductId },
      });
      if (!productExists) {
        throw new Error("Product not found");
      }
    }
  }

  try {
    const user = await prisma.user.create({
      data: {
        email: userDetails.email,
        password: hashedPassword,
        role: userDetails.role,
        managedLocationId:
          userDetails.role === Role.LOCATION_MANAGER
            ? userDetails.managedLocationId
            : undefined,
        managedProductId:
          userDetails.role === Role.PRODUCT_MANAGER
            ? userDetails.managedProductId
            : undefined,
        locationId:
          userDetails.role === Role.CUSTOMER
            ? userDetails.locationId
            : undefined,
      },
    });
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  } catch (error) {
    throw new Error("Failed to create user");
  }
}

export async function _loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
  });
  if (!user) {
    throw new Error("User not found");
  }
  const isPasswordValid = await verifyPassword(password, user.password);
  if (!isPasswordValid) {
    throw new Error("Invalid password");
  }

  const { password: _, ...userWithoutPassword } = user;
  const token = signToken({ userId: user.id, email: user.email });
  return { token, user: userWithoutPassword };
}

export async function _getUsers(user: AuthUser) {
  const qry: Prisma.UserWhereInput = {};
  if(user.role !== Role.ADMIN) {
    qry.role = Role.CUSTOMER
  }

  if (user.role === Role.LOCATION_MANAGER) {
    qry.locationId = user.managedLocationId!;
  }

  const users = await prisma.user.findMany({
    where: qry,
    select: {
      id: true,
      email: true,
      role: true,
      locationId: true,
      createdAt: true,
      location: {
        select: {
          name: true,
        },
      },
    },
  });
  return users;
}
