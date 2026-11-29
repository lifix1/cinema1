import prisma from '../../db/prisma.ts';

export class ReviewRepository {
  async findPublishedByMovieId(movieId: string) {
    return prisma.review.findMany({
      where: {
        movieId,
        isPublished: true,
      },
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
    });
  }

  async findById(id: string) {
    return prisma.review.findUnique({
      where: { id },
    });
  }

  async createOrUpdate(data: {
    movieId: string;
    userId: string;
    rating: number;
    text: string;
  }) {
    return prisma.review.upsert({
      where: {
        movieId_userId: {
          movieId: data.movieId,
          userId: data.userId,
        },
      },
      update: {
        rating: data.rating,
        text: data.text,
      },
      create: {
        movieId: data.movieId,
        userId: data.userId,
        rating: data.rating,
        text: data.text,
        isPublished: true,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async updatePublicationStatus(id: string, isPublished: boolean) {
    return prisma.review.update({
      where: { id },
      data: { isPublished },
    });
  }
}

export const reviewRepository = new ReviewRepository();
