import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class FootballApiService {
  private readonly logger = new Logger(FootballApiService.name);
  private readonly apiUrl: string;
  private readonly apiKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.apiUrl = this.configService.get<string>('FOOTBALL_API_URL') || 'https://v3.football.api-sports.io';
    this.apiKey = this.configService.get<string>('FOOTBALL_API_KEY') || 'ea7a6cec1449bc587dcb0e061cf4c89b';
  }

  /**
   * Obtiene la lista de todos los países de la API-Football (útil para que el admin escoja banderas/logos y nombres oficiales)
   */
  async fetchCountries(): Promise<any[]> {
    try {
      this.logger.log('Fetching countries list from API-Football...');
      const response = await firstValueFrom(
        this.httpService.get(`${this.apiUrl}/countries`, {
          headers: {
            'x-rapidapi-host': 'v3.football.api-sports.io',
            'x-rapidapi-key': this.apiKey,
          },
        }),
      );

      if (response.data.errors && Object.keys(response.data.errors).length > 0) {
        this.logger.error(`API Error details: ${JSON.stringify(response.data.errors)}`);
        throw new HttpException(
          `API-Football error: ${JSON.stringify(response.data.errors)}`,
          HttpStatus.BAD_REQUEST,
        );
      }

      return response.data.response || [];
    } catch (error) {
      this.logger.error(`Failed to fetch countries: ${error.message}`);
      throw new HttpException(
        `Failed to fetch countries: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async fetchWorldCupMatches(season: number = 2022): Promise<any[]> {
    try {
      this.logger.log(`Fetching World Cup matches for season ${season}...`);
      const response = await firstValueFrom(
        this.httpService.get(`${this.apiUrl}/fixtures`, {
          headers: {
            'x-rapidapi-host': 'v3.football.api-sports.io',
            'x-rapidapi-key': this.apiKey,
          },
          params: {
            league: 1, // World Cup
            season,
          },
        }),
      );

      if (response.data.errors && Object.keys(response.data.errors).length > 0) {
        throw new HttpException(
          `API-Football error: ${JSON.stringify(response.data.errors)}`,
          HttpStatus.BAD_REQUEST,
        );
      }

      return response.data.response || [];
    } catch (error) {
      this.logger.error(`Failed to fetch World Cup matches: ${error.message}`);
      throw new HttpException(
        `Failed to fetch matches: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
