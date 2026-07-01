import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsDateString, IsInt, Min, MaxLength, IsEnum, Matches } from 'class-validator';
import { MatchStage } from '../enums/match-stage.enum';

export class UpdateMatchDto {
  @ApiProperty({
    description: 'Nombre del país o equipo local',
    example: 'Argentina',
    required: false,
  })
  @IsString()
  @IsOptional()
  homeTeam?: string;

  @ApiProperty({
    description: 'Nombre del país o equipo visitante',
    example: 'Francia',
    required: false,
  })
  @IsString()
  @IsOptional()
  awayTeam?: string;

  @ApiProperty({
    description: 'URL de la bandera o logo del equipo local',
    example: 'https://media.api-sports.io/flags/ar.svg',
    required: false,
  })
  @IsString()
  @IsOptional()
  homeLogo?: string;

  @ApiProperty({
    description: 'URL de la bandera o logo del equipo visitante',
    example: 'https://media.api-sports.io/flags/fr.svg',
    required: false,
  })
  @IsString()
  @IsOptional()
  awayLogo?: string;

  @ApiProperty({
    description: 'Fecha y hora programada para el partido',
    example: '2026-12-18T16:00:00.000Z',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  date?: string;

  @ApiProperty({
    description: 'Estado actual del partido. NS: No empezado, LIVE: En vivo, FT: Terminado',
    example: 'FT',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(10)
  status?: string;

  @ApiProperty({
    description: 'Goles anotados por el equipo local (tiempo real)',
    example: 3,
    minimum: 0,
    required: false,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  homeScore?: number;

  @ApiProperty({
    description: 'Goles anotados por el equipo visitante (tiempo real)',
    example: 3,
    minimum: 0,
    required: false,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  awayScore?: number;

  @ApiProperty({
    description: 'ID de la liga',
    example: 1,
    required: false,
  })
  @IsInt()
  @IsOptional()
  leagueId?: number;

  @ApiProperty({
    description: 'Fase o ronda del partido',
    enum: MatchStage,
    example: MatchStage.FASE_DE_GRUPOS,
    required: false,
  })
  @IsEnum(MatchStage, { message: 'La fase (round) debe ser una de las opciones válidas del Mundial' })
  @IsOptional()
  round?: MatchStage;

  @ApiProperty({
    description: 'Letra del grupo (A-H). Aplica si la fase es "Fase de Grupos"',
    example: 'A',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Matches(/^[A-H]$/, { message: 'El grupo debe ser una única letra mayúscula entre la A y la H' })
  group?: string;
}
