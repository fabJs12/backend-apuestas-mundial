import { Injectable } from '@nestjs/common';

@Injectable()
export class PredictionEvaluatorService {
  /**
   * Evaluates a prediction against the actual match score and returns the points earned and details.
   */
  evaluate(
    predHome: number,
    predAway: number,
    actHome: number,
    actAway: number,
    predictionCreatedAt: Date,
    matchDate: Date,
  ) {
    const isExact = predHome === actHome && predAway === actAway;
    
    // Determine winner/draw
    const predResult = predHome > predAway ? 'home' : predHome < predAway ? 'away' : 'draw';
    const actResult = actHome > actAway ? 'home' : actHome < actAway ? 'away' : 'draw';
    const isWinnerCorrect = predResult === actResult;

    // Determine goal difference (margin)
    const predDiff = predHome - predAway;
    const actDiff = actHome - actAway;
    const isDifferenceCorrect = isWinnerCorrect && predDiff === actDiff;

    let basePoints = 0;

    if (isExact) {
      basePoints = 5;
    } else if (isWinnerCorrect) {
      basePoints = 3;
      if (isDifferenceCorrect) {
        basePoints += 2; // Adds 2 points for correct goal difference
      }
    }

    // Check if early prediction (> 24 hours before match date)
    const matchTime = new Date(matchDate).getTime();
    const createdTime = new Date(predictionCreatedAt).getTime();
    const timeDiffMs = matchTime - createdTime;
    const twentyFourHoursMs = 24 * 60 * 60 * 1000;
    
    const isEarly = timeDiffMs > twentyFourHoursMs;
    const earlyPredictionBonus = isEarly;
    
    // Early prediction awards 1 extra point if the user earned any base points
    // (or we can award it unconditionally. Let's make it add to basePoints, so if basePoints > 0, they get +1,
    // otherwise 0. Typically, bonus points require getting something right, so if basePoints > 0, they get the bonus)
    const bonusPoints = isEarly && basePoints > 0 ? 1 : 0;
    const pointsEarned = basePoints + bonusPoints;

    return {
      pointsEarned,
      exactResult: isExact,
      correctWinner: isWinnerCorrect,
      correctDifference: isDifferenceCorrect,
      earlyPredictionBonus,
    };
  }

  /**
   * Recalculates the streak bonus points for a user's predictions.
   * "por cada 3 partidos consecutivos acertados (al menos el ganador), suma 2 puntos adicionales"
   */
  calculateStreaks(predictions: { id: number; correctWinner: boolean }[]): { id: number; bonus: number }[] {
    const results: { id: number; bonus: number }[] = [];
    let currentStreak = 0;

    for (const pred of predictions) {
      if (pred.correctWinner) {
        currentStreak++;
        if (currentStreak === 3) {
          results.push({ id: pred.id, bonus: 2 });
          currentStreak = 0; // Reset streak count after rewarding
        } else {
          results.push({ id: pred.id, bonus: 0 });
        }
      } else {
        currentStreak = 0; // Reset streak if prediction is incorrect
        results.push({ id: pred.id, bonus: 0 });
      }
    }

    return results;
  }
}
