import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, Min } from 'class-validator';

export class CreatePredictionDto {
  @ApiProperty({
    description: 'ID de partido asignado por API-Football (fixture ID)',
    example: 866085,
  })
  @IsInt()
  @IsNotEmpty()
  matchId: number;

  @ApiProperty({
    description: 'Puntaje de goles predicho para el equipo local',
    example: 2,
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @IsNotEmpty()
  homeScore: number;

  @ApiProperty({
    description: 'Puntaje de goles predicho para el equipo visitante',
    example: 1,
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @IsNotEmpty()
  awayScore: number;
}
