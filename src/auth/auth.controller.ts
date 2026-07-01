import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Registrar un nuevo participante' })
  @ApiResponse({ status: 201, description: 'Registro exitoso. Retorna los datos del usuario y el token de acceso.' })
  @ApiResponse({ status: 400, description: 'Payload de registro inválido.' })
  @ApiResponse({ status: 409, description: 'El nombre de usuario o el correo electrónico ya se encuentra registrado.' })
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión' })
  @ApiResponse({ status: 200, description: 'Autenticación exitosa. Retorna los datos del usuario y el token de acceso.' })
  @ApiResponse({ status: 400, description: 'Payload de login inválido.' })
  @ApiResponse({ status: 401, description: 'Nombre de usuario, correo o contraseña incorrectos.' })
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
