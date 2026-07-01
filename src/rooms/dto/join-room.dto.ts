import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class JoinRoomDto {
  @ApiProperty({
    description: 'Código de invitación único generado para la sala (6 caracteres hex)',
    example: 'B3E1F8',
  })
  @IsString()
  @IsNotEmpty()
  code: string;
}
