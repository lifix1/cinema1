import { Prisma } from '@prisma/client';
import prisma from '../../db/prisma.ts';

export class MovieRepository {
  async findAll(params: {
    genreId?: number;
    search?: string;
    page: number;
    limit: number;
  }) {
    const where: Prisma.MovieWhereInput = {};

    if (params.genreId) {
      where.genres = {
        some: { genreId: params.genreId },
      };
    }

    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { originalTitle: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [total, items] = await Promise.all([
      prisma.movie.count({ where }),
      prisma.movie.findMany({
        where,
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          genres: {
            include: {
              genre: true,
            },
          },
        },
      }),
    ]);

    return { total, items };
  }

  async findById(id: string) {
    return prisma.movie.findUnique({
      where: { id },
      include: {
        genres: {
          include: {
            genre: true,
          },
        },
        sessions: {
          where: {
            startTime: { gte: new Date() },
            status: { in: ['SCHEDULED', 'OPEN'] },
          },
          orderBy: { startTime: 'asc' },
          include: {
            hall: true,
          },
        },
        reviews: {
          where: { isPublished: true },
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });
  }

  async create(data: {
    tmdbId?: number;
    title: string;
    originalTitle?: string;
    description?: string;
    durationMinutes: number;
    releaseYear: number;
    posterUrl?: string;
    backdropUrl?: string;
    ageRating?: string;
    rating?: number;
    genreIds?: number[];
  }) {
    return prisma.movie.create({
      data: {
        tmdbId: data.tmdbId,
        title: data.title,
        originalTitle: data.originalTitle,
        description: data.description,
        durationMinutes: data.durationMinutes,
        releaseYear: data.releaseYear,
        posterUrl: data.posterUrl,
        backdropUrl: data.backdropUrl,
        ageRating: data.ageRating,
        rating: data.rating ?? 0.0,
        ...(data.genreIds && data.genreIds.length > 0
          ? {
              genres: {
                create: data.genreIds.map((genreId) => ({ genreId })),
              },
            }
          : {}),
      },
      include: {
        genres: {
          include: {
            genre: true,
          },
        },
      },
    });
  }

  async deleteById(id: string) {
    return prisma.movie.delete({
      where: { id },
    });
  }

  async findAllGenres() {
    return prisma.genre.findMany({
      orderBy: { name: 'asc' },
    });
  }
}

export const movieRepository = new MovieRepository();
