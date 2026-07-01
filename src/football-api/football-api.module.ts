import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { FootballApiService } from './football-api.service';

@Module({
  imports: [HttpModule],
  providers: [FootballApiService],
  exports: [FootballApiService],
})
export class FootballApiModule {}
