// The day, the hour and the sky of the games replayed on a game day (data/plays.js), where a source gives them; the hour is one
// within the game. Sources and what is not known (the sky of 1916, 1928, 1990 and 1999): evidence/grant-field/game-day.md, "The weather".
export const SKIES = {
  1916: { day: [10, 7], hour: 15.5 },
  1917: { day: [10, 6] },
  1928: { day: [10, 20] },
  1952: { day: [11, 15], hour: 16.1 },                // "a beautiful day", the game ending toward sundown
  1962: { day: [11, 17], hour: 15, grey: 1 },
  1976: { day: [11, 6], hour: 15 },
  1990: { day: [10, 13], hour: 13.2 },
  1999: { day: [11, 27], hour: 15.3 },
  2008: { day: [11, 1], hour: 16.6 },
  2009: { day: [9, 10], night: true },
  2015: { day: [10, 24], night: true },
  2023: { day: [10, 28], night: true },
  2024: { day: [11, 9], hour: 13.2 },
};
