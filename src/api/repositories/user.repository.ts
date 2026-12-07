import { Role } from '@prisma/client';
import prisma from '../../db/prisma.ts';

export class UserRepository {
  async findByEmailForAuth(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
      },
    });
  }

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async create(data: {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    phone?: string;
    role?: Role;
  }) {
    return prisma.user.create({
      data: {
        email: data.email,
        passwordHash: data.passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        role: data.role ?? Role.CUSTOMER,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async hasAnyAdmin() {
    const count = await prisma.user.count({
      where: { role: Role.ADMIN },
    });
    return count > 0;
  }

  async findFirstAdminForAuth() {
    const defaultAdmin = await prisma.user.findUnique({
      where: { email: 'admin@lumiere.ru' },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
      },
    });

    if (defaultAdmin && defaultAdmin.role === Role.ADMIN) {
      return defaultAdmin;
    }

    return prisma.user.findFirst({
      where: { role: Role.ADMIN },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
      },
    });
  }

  async claimInitialAdmin(passwordHash: string) {
    return prisma.$transaction(async (tx) => {
      const existingAdminCount = await tx.user.count({
        where: { role: Role.ADMIN },
      });
      if (existingAdminCount > 0) {
        return null;
      }

      const existingByEmail = await tx.user.findUnique({
        where: { email: 'admin@lumiere.ru' },
        select: { id: true },
      });

      if (existingByEmail) {
        return tx.user.update({
          where: { id: existingByEmail.id },
          data: {
            passwordHash,
            role: Role.ADMIN,
          },
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            role: true,
            createdAt: true,
          },
        });
      }

      return tx.user.create({
        data: {
          email: 'admin@lumiere.ru',
          passwordHash,
          firstName: 'Александр',
          lastName: 'Смирнов',
          role: Role.ADMIN,
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
          createdAt: true,
        },
      });
    });
  }
}

export const userRepository = new UserRepository();
