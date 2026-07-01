import { Body, Controller, Get, Post, UseGuards, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { PredictionsService } from './predictions.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { CreatePredictionDto } from './dto/create-prediction.dto';

@ApiTags('Predicciones')
@ApiBearerAuth()
@Controller('predictions')
@UseGuards(JwtAuthGuard)
export class PredictionsController {
  constructor(private readonly predictionsService: PredictionsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear o actualizar la predicción para un partido' })
  @ApiResponse({ status: 201, description: 'Predicción guardada con éxito.' })
  @ApiResponse({ status: 400, description: 'No se puede predecir porque el partido ya empezó o el payload es inválido.' })
  @ApiResponse({ status: 404, description: 'El partido no existe en la base de datos.' })
  createOrUpdatePrediction(@GetUser('id') userId: number, @Body() dto: CreatePredictionDto) {
    return this.predictionsService.createOrUpdatePrediction(userId, dto);
  }

  @Get('me')
  @ApiOperation({ summary: 'Obtener las predicciones del usuario autenticado' })
  @ApiResponse({ status: 200, description: 'Retorna la lista de predicciones del usuario.' })
  @ApiResponse({ status: 401, description: 'Acceso denegado, token ausente o inválido.' })
  getMyPredictions(@GetUser('id') userId: number) {
    return this.predictionsService.getMyPredictions(userId);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Obtener las predicciones registradas por otro usuario' })
  @ApiParam({ name: 'userId', description: 'Identificador del usuario a consultar', example: 1 })
  @ApiResponse({ status: 200, description: 'Retorna la lista de predicciones del usuario consultado.' })
  @ApiResponse({ status: 401, description: 'Acceso denegado.' })
  getUserPredictions(@Param('userId', ParseIntPipe) userId: number) {
    return this.predictionsService.getUserPredictions(userId);
  }
}
