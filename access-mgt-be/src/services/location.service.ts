import { prisma } from "../lib/prisma";

export async function _getLocations() {
  const locations = await prisma.location.findMany();
  return locations;
}

export async function _createLocation(name: string) {
  const existingLocation = await prisma.location.findUnique({
    where: { name },
  });
  if (existingLocation) {
    throw new Error("Location already exists");
  }

  const location = await prisma.location.create({
    data: { name },
  });
  return location;
}
