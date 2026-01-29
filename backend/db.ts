import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

// // db.ts
// import { PrismaClient } from "@prisma/client";

// declare global {
//   // eslint-disable-next-line no-var
//   var prisma: PrismaClient | undefined;
// }

// export const prisma =
//   global.prisma ||
//   new PrismaClient({
//     log: ["error", "warn"], // 필요하면 ["query"]도 추가
//   });

// if (process.env.NODE_ENV !== "production") global.prisma = prisma;
