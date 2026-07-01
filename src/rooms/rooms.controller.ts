import { Body, Controller, Get, Param, Post, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { RoomsService } from './rooms.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { CreateRoomDto } from './dto/create-room.dto';
import { JoinRoomDto } from './dto/join-room.dto';

@ApiTags('Salas (Grupos)')
@ApiBearerAuth()
@Controller('rooms')
@UseGuards(JwtAuthGuard)
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear una sala privada y generar código de invitación alfanumérico' })
  @ApiResponse({ status: 201, description: 'Sala privada creada. El creador se une automáticamente como miembro.' })
  createRoom(@GetUser('id') userId: number, @Body() dto: CreateRoomDto) {
    return this.roomsService.createRoom(userId, dto);
  }

  @Post('join')
  @ApiOperation({ summary: 'Unirse a una sala privada usando su código de invitación' })
  @ApiResponse({ status: 201, description: 'Unión exitosa. Ahora participas en el grupo.' })
  @ApiResponse({ status: 404, description: 'Código de invitación no válido.' })
  @ApiResponse({ status: 409, description: 'Ya perteneces a esta sala privada.' })
  joinRoom(@GetUser('id') userId: number, @Body() dto: JoinRoomDto) {
    return this.roomsService.joinRoom(userId, dto.code);
  }

  @Get('me')
  @ApiOperation({ summary: 'Obtener la lista de salas privadas a las que pertenece el usuario' })
  @ApiResponse({ status: 200, description: 'Retorna la lista de salas privadas asociadas al usuario logueado.' })
  getMyRooms(@GetUser('id') userId: number) {
    return this.roomsService.getMyRooms(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener el detalle y tabla de posiciones interna (ranking) de una sala' })
  @ApiParam({ name: 'id', description: 'ID identificador de la sala privada', example: 1 })
  @ApiResponse({ status: 200, description: 'Retorna el nombre, código y tabla de puntuación de la sala ordenada de mayor a menor.' })
  @ApiResponse({ status: 403, description: 'No eres miembro de esta sala y no puedes ver sus detalles.' })
  @ApiResponse({ status: 404, description: 'La sala privada no existe.' })
  getRoomDetails(@GetUser('id') userId: number, @Param('id', ParseIntPipe) roomId: number) {
    return this.roomsService.getRoomDetails(userId, roomId);
  }
}
