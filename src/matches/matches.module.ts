import { Module, forwardRef } from '@nestjs/common';
import { MatchesService } from './matches.service';
import { MatchesController } from './matches.controller';
import { FootballApiModule } from '../football-api/football-api.module';
import { PredictionsModule } from '../predictions/predictions.module';

@Module({
  imports: [
    FootballApiModule,
    forwardRef(() => PredictionsModule),
  ],
  providers: [MatchesService],
  controllers: [MatchesController],
  exports: [MatchesService],
})
export class MatchesModule {}
