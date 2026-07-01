import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';

@ApiTags('Usuarios')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('leaderboard')
  @ApiOperation({ summary: 'Obtener la tabla de posiciones global de puntos' })
  @ApiResponse({ status: 200, description: 'Retorna la lista de todos los participantes ordenada por puntos de mayor a menor.' })
  getLeaderboard() {
    return this.usersService.getLeaderboard();
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener el perfil del usuario autenticado' })
  @ApiResponse({ status: 200, description: 'Retorna los detalles de perfil del usuario logueado.' })
  @ApiResponse({ status: 401, description: 'Token de acceso JWT no proporcionado o inválido.' })
  getProfile(@GetUser('id') userId: number) {
    return this.usersService.getProfile(userId);
  }
}
