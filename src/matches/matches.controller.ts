import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBearerAuth } from '@nestjs/swagger';
import { MatchesService } from './matches.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateMatchDto } from './dto/create-match.dto';
import { UpdateMatchDto } from './dto/update-match.dto';

@ApiTags('Partidos')
@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los partidos de fútbol registrados' })
  @ApiQuery({ name: 'status', required: false, description: 'Filtrar por estado (NS: No empezado, LIVE: En vivo, FT: Terminado)', example: 'NS' })
  @ApiResponse({ status: 200, description: 'Retorna la lista de partidos.' })
  getMatches(@Query('status') status?: string) {
    return this.matchesService.getMatches(status);
  }

  @Get('countries')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener el listado oficial de países y banderas desde API-Football' })
  @ApiResponse({ status: 200, description: 'Retorna la lista de países y banderas obtenidas de la API.' })
  @ApiResponse({ status: 401, description: 'No autorizado, requiere token JWT.' })
  getCountries() {
    return this.matchesService.getCountries();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener los detalles de un partido por su ID' })
  @ApiParam({ name: 'id', description: 'ID autoincremental del partido', example: 1 })
  @ApiResponse({ status: 200, description: 'Partido encontrado.' })
  @ApiResponse({ status: 404, description: 'El partido no existe.' })
  getMatch(@Param('id', ParseIntPipe) id: number) {
    return this.matchesService.getMatch(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear un partido manualmente (Sólo Administrador)' })
  @ApiResponse({ status: 201, description: 'Partido creado con éxito.' })
  @ApiResponse({ status: 401, description: 'No autorizado, token JWT inválido.' })
  @ApiResponse({ status: 403, description: 'Acceso prohibido, se requiere rol de Administrador.' })
  createMatch(@Body() dto: CreateMatchDto) {
    return this.matchesService.createMatch(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar datos de un partido e ingresar resultados en tiempo real (Sólo Administrador)' })
  @ApiParam({ name: 'id', description: 'ID autoincremental del partido', example: 1 })
  @ApiResponse({ status: 200, description: 'Partido actualizado con éxito.' })
  @ApiResponse({ status: 401, description: 'No autorizado, token JWT inválido.' })
  @ApiResponse({ status: 403, description: 'Acceso prohibido, se requiere rol de Administrador.' })
  @ApiResponse({ status: 404, description: 'El partido no existe.' })
  updateMatch(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMatchDto) {
    return this.matchesService.updateMatch(id, dto);
  }
}
