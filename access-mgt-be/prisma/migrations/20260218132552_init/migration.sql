-- CreateTable
CREATE TABLE "Permission" (
    "id" TEXT NOT NULL,
    "name" "Role" NOT NULL,
    "permissions" TEXT[],

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);
