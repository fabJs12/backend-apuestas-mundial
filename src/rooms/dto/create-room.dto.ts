import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateRoomDto {
  @ApiProperty({
    description: 'Nombre descriptivo de la sala privada (grupo)',
    example: 'Predicciones del Grupo C24',
    minLength: 3,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3, { message: 'El nombre de la sala debe tener al menos 3 caracteres' })
  name: string;
}
