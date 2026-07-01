import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FootballApiService } from '../football-api/football-api.service';
import { PredictionEvaluatorService } from '../predictions/prediction-evaluator.service';
import { CreateMatchDto } from './dto/create-match.dto';
import { UpdateMatchDto } from './dto/update-match.dto';

@Injectable()
export class MatchesService {
  private readonly logger = new Logger(MatchesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly footballApi: FootballApiService,
    private readonly evaluator: PredictionEvaluatorService,
  ) {}

  async getMatches(status?: string) {
    const where: any = {};
    if (status) {
      where.status = status;
    }
    return this.prisma.match.findMany({
      where,
      orderBy: {
        date: 'asc',
      },
    });
  }

  async getMatch(id: number) {
    const match = await this.prisma.match.findUnique({
      where: { id },
    });
    if (!match) {
      throw new NotFoundException(`Match with ID ${id} not found`);
    }
    return match;
  }

  /**
   * Obtiene el listado de países oficiales desde API-Football
   */
  async getCountries() {
    return this.footballApi.fetchCountries();
  }

  /**
   * Crea un partido manualmente (Sólo Administrador)
   */
  async createMatch(dto: CreateMatchDto) {
    let groupUpper: string | null = null;
    // Validar regla de 4 países por grupo si es Fase de Grupos
    if (dto.round === 'Fase de Grupos') {
      if (!dto.group) {
        throw new BadRequestException('El campo "group" (letra de grupo) es obligatorio para la Fase de Grupos.');
      }
      await this.validateGroupLimit(dto.homeTeam, dto.awayTeam, dto.group);
      groupUpper = dto.group.toUpperCase();
    }

    return this.prisma.match.create({
      data: {
        homeTeam: dto.homeTeam,
        awayTeam: dto.awayTeam,
        homeLogo: dto.homeLogo,
        awayLogo: dto.awayLogo,
        date: new Date(dto.date),
        status: 'NS',
        leagueId: dto.leagueId ?? 1,
        round: dto.round,
        group: groupUpper,
      },
    });
  }

  /**
   * Actualiza datos de un partido o ingresa resultados en tiempo real (Sólo Administrador)
   */
  async updateMatch(id: number, dto: UpdateMatchDto) {
    const existing = await this.prisma.match.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Match with ID ${id} not found`);
    }

    // Resolver valores objetivos para validación de grupo
    const targetRound = dto.round !== undefined ? dto.round : existing.round;
    const targetGroup = dto.group !== undefined ? dto.group : existing.group;
    const targetHome = dto.homeTeam !== undefined ? dto.homeTeam : existing.homeTeam;
    const targetAway = dto.awayTeam !== undefined ? dto.awayTeam : existing.awayTeam;

    if (targetRound === 'Fase de Grupos') {
      if (!targetGroup) {
        throw new BadRequestException('El campo "group" (letra de grupo) es obligatorio para la Fase de Grupos.');
      }

      // Validar límite si hubo algún cambio en equipos, fase o grupo
      const groupChanged = dto.group !== undefined && dto.group !== existing.group;
      const roundChanged = dto.round !== undefined && dto.round !== existing.round;
      const homeChanged = dto.homeTeam !== undefined && dto.homeTeam !== existing.homeTeam;
      const awayChanged = dto.awayTeam !== undefined && dto.awayTeam !== existing.awayTeam;

      if (groupChanged || roundChanged || homeChanged || awayChanged) {
        await this.validateGroupLimit(targetHome, targetAway, targetGroup, id);
      }
    }

    const updateData: any = {};
    if (dto.homeTeam !== undefined) updateData.homeTeam = dto.homeTeam;
    if (dto.awayTeam !== undefined) updateData.awayTeam = dto.awayTeam;
    if (dto.homeLogo !== undefined) updateData.homeLogo = dto.homeLogo;
    if (dto.awayLogo !== undefined) updateData.awayLogo = dto.awayLogo;
    if (dto.date !== undefined) updateData.date = new Date(dto.date);
    if (dto.status !== undefined) updateData.status = dto.status;
    if (dto.homeScore !== undefined) updateData.homeScore = dto.homeScore;
    if (dto.awayScore !== undefined) updateData.awayScore = dto.awayScore;
    if (dto.leagueId !== undefined) updateData.leagueId = dto.leagueId;
    if (dto.round !== undefined) updateData.round = dto.round;
    
    // Si la fase cambia a otra que no sea grupos, remover el grupo
    if (dto.round !== undefined) {
      updateData.group = dto.round === 'Fase de Grupos' ? (dto.group || existing.group)?.toUpperCase() : null;
    } else if (dto.group !== undefined) {
      updateData.group = dto.group?.toUpperCase();
    }

    const updated = await this.prisma.match.update({
      where: { id },
      data: updateData,
    });

    // Si el partido finaliza (FT), procesar predicciones
    if (updated.status === 'FT' && updated.homeScore !== null && updated.awayScore !== null) {
      await this.processPredictionsForMatch(updated.id, updated.homeScore, updated.awayScore);
    }

    return updated;
  }

  /**
   * Regla de negocio: "en un grupo debe haber 4 países sí o sí"
   * Verifica que al agregar un partido a un grupo, la cantidad total de países únicos no exceda 4.
   */
  private async validateGroupLimit(homeTeam: string, awayTeam: string, group: string, excludeMatchId?: number) {
    const upperGroup = group.toUpperCase();
    const where: any = {
      round: 'Fase de Grupos',
      group: upperGroup,
    };
    if (excludeMatchId) {
      where.id = { not: excludeMatchId };
    }

    // Obtener los partidos existentes en ese grupo
    const groupMatches = await this.prisma.match.findMany({
      where,
    });

    // Recolectar países únicos asignados
    const uniqueTeams = new Set<string>();
    for (const m of groupMatches) {
      uniqueTeams.add(m.homeTeam);
      uniqueTeams.add(m.awayTeam);
    }

    // Agregar hipotéticamente los países del nuevo partido
    const tempTeams = new Set(uniqueTeams);
    tempTeams.add(homeTeam);
    tempTeams.add(awayTeam);

    // Si excede el límite de 4, lanzar error de petición inválida
    if (tempTeams.size > 4) {
      throw new BadRequestException(
        `Regla de Negocio: El Grupo "${upperGroup}" no puede tener más de 4 países. ` +
        `Países actuales en el grupo: [${Array.from(uniqueTeams).join(', ')}]. ` +
        `No se puede agregar el partido entre "${homeTeam}" y "${awayTeam}" porque introduciría un 5to país.`,
      );
    }
  }

  private async processPredictionsForMatch(matchId: number, actualHome: number, actualAway: number) {
    this.logger.log(`Processing predictions for finished match ${matchId} (Manually updated)...`);
    
    const match = await this.prisma.match.findUnique({ where: { id: matchId } });
    if (!match) return;

    const predictions = await this.prisma.prediction.findMany({
      where: { matchId },
    });

    const userIdsToRecalculate = new Set<number>();

    for (const pred of predictions) {
      const evaluation = this.evaluator.evaluate(
        pred.homeScore,
        pred.awayScore,
        actualHome,
        actualAway,
        pred.createdAt,
        match.date,
      );

      await this.prisma.prediction.update({
        where: { id: pred.id },
        data: {
          pointsEarned: evaluation.pointsEarned,
          exactResult: evaluation.exactResult,
          correctWinner: evaluation.correctWinner,
          correctDifference: evaluation.correctDifference,
          earlyPredictionBonus: evaluation.earlyPredictionBonus,
        },
      });

      userIdsToRecalculate.add(pred.userId);
    }

    for (const userId of userIdsToRecalculate) {
      await this.recalculateUserPoints(userId);
    }
  }

  async recalculateUserPoints(userId: number) {
    const userPredictions = await this.prisma.prediction.findMany({
      where: {
        userId,
        pointsEarned: { not: null },
      },
      include: {
        match: true,
      },
      orderBy: {
        match: {
          date: 'asc',
        },
      },
    });

    const streakResults = this.evaluator.calculateStreaks(
      userPredictions.map(p => ({ id: p.id, correctWinner: p.correctWinner })),
    );

    let totalPoints = 0;

    for (const streakRes of streakResults) {
      const originalPred = userPredictions.find(p => p.id === streakRes.id);
      if (!originalPred) continue;

      await this.prisma.prediction.update({
        where: { id: streakRes.id },
        data: {
          streakBonusEarned: streakRes.bonus,
        },
      });

      totalPoints += (originalPred.pointsEarned || 0) + streakRes.bonus;
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        points: totalPoints,
      },
    });

    this.logger.log(`Recalculated points for user ID ${userId}: ${totalPoints} pts`);
  }
}
