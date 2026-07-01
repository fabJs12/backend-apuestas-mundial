import { Module, forwardRef } from '@nestjs/common';
import { PredictionsService } from './predictions.service';
import { PredictionsController } from './predictions.controller';
import { PredictionEvaluatorService } from './prediction-evaluator.service';
import { MatchesModule } from '../matches/matches.module';

@Module({
  imports: [forwardRef(() => MatchesModule)],
  providers: [PredictionsService, PredictionEvaluatorService],
  controllers: [PredictionsController],
  exports: [PredictionsService, PredictionEvaluatorService],
})
export class PredictionsModule {}
