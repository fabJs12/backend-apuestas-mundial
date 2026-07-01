import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsDateString, IsInt, IsEnum, Matches } from 'class-validator';
import { MatchStage } from '../enums/match-stage.enum';

export class CreateMatchDto {
  @ApiProperty({
    description: 'Nombre del país o equipo local',
    example: 'Argentina',
  })
  @IsString()
  @IsNotEmpty()
  homeTeam: string;

  @ApiProperty({
    description: 'Nombre del país o equipo visitante',
    example: 'Francia',
  })
  @IsString()
  @IsNotEmpty()
  awayTeam: string;

  @ApiProperty({
    description: 'URL de la bandera o logo del equipo local (opcional)',
    example: 'https://media.api-sports.io/flags/ar.svg',
    required: false,
  })
  @IsString()
  @IsOptional()
  homeLogo?: string;

  @ApiProperty({
    description: 'URL de la bandera o logo del equipo visitante (opcional)',
    example: 'https://media.api-sports.io/flags/fr.svg',
    required: false,
  })
  @IsString()
  @IsOptional()
  awayLogo?: string;

  @ApiProperty({
    description: 'Fecha y hora programada para el inicio del partido',
    example: '2026-12-18T16:00:00.000Z',
  })
  @IsDateString()
  @IsNotEmpty()
  date: string;

  @ApiProperty({
    description: 'ID de la liga (ej. 1 para el Mundial, opcional)',
    example: 1,
    required: false,
  })
  @IsInt()
  @IsOptional()
  leagueId?: number;

  @ApiProperty({
    description: 'Fase en la que se juega el partido (Fase de Grupos, Octavos de Final, Cuartos de Final, Semifinal, Tercer Puesto, Final)',
    enum: MatchStage,
    example: MatchStage.FASE_DE_GRUPOS,
  })
  @IsEnum(MatchStage, { message: 'La fase (round) debe ser una de las opciones válidas del Mundial' })
  @IsNotEmpty()
  round: MatchStage;

  @ApiProperty({
    description: 'Letra del grupo (A-H). Obligatorio si la fase es "Fase de Grupos"',
    example: 'A',
    required: false,
  })
  @IsString()
  @IsOptional()
  @Matches(/^[A-H]$/, { message: 'El grupo debe ser una única letra mayúscula entre la A y la H' })
  group?: string;
}
