import { BadRequestException, Injectable, NotFoundException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePredictionDto } from './dto/create-prediction.dto';
import { MatchesService } from '../matches/matches.service';

@Injectable()
export class PredictionsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => MatchesService))
    private readonly matchesService: MatchesService,
  ) {}

  async createOrUpdatePrediction(userId: number, dto: CreatePredictionDto) {
    const { matchId, homeScore, awayScore } = dto;

    // 1. Check if the match exists
    const match = await this.prisma.match.findUnique({
      where: { id: matchId },
    });

    if (!match) {
      throw new NotFoundException(`Match with ID ${matchId} not found. Ensure matches are synced first.`);
    }

    // 2. Check if the match has already started
    const now = new Date();
    if (new Date(match.date).getTime() <= now.getTime()) {
      throw new BadRequestException('Cannot place or edit predictions for a match that has already started.');
    }

    // 3. Create or update the prediction
    const prediction = await this.prisma.prediction.upsert({
      where: {
        userId_matchId: {
          userId,
          matchId,
        },
      },
      update: {
        homeScore,
        awayScore,
        createdAt: new Date(), // resets creation time for early prediction bonus if they edit it
      },
      create: {
        userId,
        matchId,
        homeScore,
        awayScore,
      },
    });

    return prediction;
  }

  async getMyPredictions(userId: number) {
    return this.prisma.prediction.findMany({
      where: { userId },
      include: {
        match: true,
      },
      orderBy: {
        match: {
          date: 'asc',
        },
      },
    });
  }

  async getUserPredictions(targetUserId: number) {
    return this.prisma.prediction.findMany({
      where: { userId: targetUserId },
      include: {
        match: true,
      },
      orderBy: {
        match: {
          date: 'asc',
        },
      },
    });
  }
}
