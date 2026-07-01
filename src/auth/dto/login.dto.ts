import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'Nombre de usuario o correo electrónico del participante',
    example: 'jaime123',
  })
  @IsString()
  @IsNotEmpty()
  usernameOrEmail: string;

  @ApiProperty({
    description: 'Contraseña de la cuenta del usuario',
    example: 'secreto123',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}
