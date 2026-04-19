export interface Drink {
  id: string;
  type: 'beer' | 'whiskey' | 'shot' | 'custom';
  timestamp: number;
  name: string;
}

export interface SessionStats {
  totalDrinks: number;
  beerCount: number;
  whiskeyCount: number;
  shotCount: number;
  buzzPoints: number;
  confidence: number;
  stability: number;
  washroomTrips: number;
  burps: number;
  threwUp: boolean;
  fastestDrink: number | null;
  avgPegPace: string;
  chugPR: number | null;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  unlocked: boolean;
}

export function calculateStats(
  drinks: Drink[],
  washroomTrips: number,
  burps: number,
  threwUp: boolean,
  sessionStartTime: number | null,
): SessionStats {
  let beer = 0;
  let whiskey = 0;
  let shots = 0;
  let buzz = 0;
  let fastest: number | null = null;

  drinks.forEach((drink, index) => {
    // Counts
    if (drink.type === 'beer') beer++;
    else if (drink.type === 'whiskey') whiskey++;
    else if (drink.type === 'shot') shots++;

    // Buzz Points
    let points = 0;
    if (drink.type === 'beer') points = 10;
    else if (drink.type === 'whiskey') points = 15;
    else if (drink.type === 'shot') points = 12;
    else points = 8;

    // Speed bonus: if drink was added within 5 mins of the previous one
    if (index > 0) {
      const diff = (drink.timestamp - drinks[index - 1].timestamp) / 1000;
      if (diff < 300) {
        points += 5;
      }
      if (diff < 60) {
        points += 3; // extra bonus for <1 min
      }
      if (fastest === null || diff < fastest) {
        fastest = diff;
      }
    }

    buzz += points;
  });

  // Threw up penalty
  if (threwUp) {
    buzz = Math.max(0, buzz - 20);
  }

  // Stability Index: starts at 100, drops with drinks
  // More whiskey/shots drop it harder
  const whiskeyPenalty = whiskey * 12;
  const shotPenalty = shots * 10;
  const beerPenalty = beer * 6;
  const stability = Math.max(0, Math.min(100, 100 - beerPenalty - whiskeyPenalty - shotPenalty + washroomTrips * 3));

  // Confidence: bell curve — rises, peaks around 4-6 drinks, then plateau
  let confidence = 0;
  const drinkCount = drinks.length;
  if (drinkCount <= 0) confidence = 0;
  else if (drinkCount <= 2) confidence = drinkCount * 20;
  else if (drinkCount <= 5) confidence = 40 + (drinkCount - 2) * 15;
  else if (drinkCount <= 8) confidence = 85 + (drinkCount - 5) * 5;
  else confidence = 100;
  if (threwUp) confidence = Math.max(10, confidence - 40);
  confidence = Math.min(100, confidence);

  // Avg peg pace
  let avgPegPace = '--:--';
  if (drinks.length > 0 && sessionStartTime) {
    const totalSessionSeconds = (Date.now() - sessionStartTime) / 1000;
    const avgSeconds = totalSessionSeconds / drinks.length;
    const mins = Math.floor(avgSeconds / 60);
    const secs = Math.floor(avgSeconds % 60);
    avgPegPace = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  // Chug PR (same as fastest but displayed differently)
  const chugPR = fastest;

  return {
    totalDrinks: drinks.length,
    beerCount: beer,
    whiskeyCount: whiskey,
    shotCount: shots,
    buzzPoints: buzz,
    confidence,
    stability,
    washroomTrips,
    burps,
    threwUp,
    fastestDrink: fastest,
    avgPegPace,
    chugPR,
  };
}

export function checkAchievements(stats: SessionStats): Achievement[] {
  const achievements: Achievement[] = [
    {
      id: 'speed_demon',
      title: 'Speed Demon',
      description: 'Fastest drink under 10 seconds',
      emoji: '⚡',
      unlocked: stats.fastestDrink !== null && stats.fastestDrink < 10,
    },
    {
      id: 'iron_liver',
      title: 'Iron Liver',
      description: '10+ drinks in one session',
      emoji: '🫁',
      unlocked: stats.totalDrinks >= 10,
    },
    {
      id: 'balanced_drinker',
      title: 'Balanced Drinker',
      description: 'Stability above 50% with 5+ drinks',
      emoji: '⚖️',
      unlocked: stats.stability >= 50 && stats.totalDrinks >= 5,
    },
    {
      id: 'buzz_master',
      title: 'Buzz Master',
      description: 'Reach 100+ Buzz Points',
      emoji: '🔥',
      unlocked: stats.buzzPoints >= 100,
    },
    {
      id: 'party_starter',
      title: 'Party Starter',
      description: 'First 3 drinks in quick succession',
      emoji: '🎉',
      unlocked: stats.totalDrinks >= 3 && stats.fastestDrink !== null && stats.fastestDrink < 180,
    },
    {
      id: 'hydration_hero',
      title: 'Hydration Hero',
      description: '5+ washroom trips',
      emoji: '💧',
      unlocked: stats.washroomTrips >= 5,
    },
  ];

  return achievements;
}
