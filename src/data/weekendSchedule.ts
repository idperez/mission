// Gilbert observes Mountain Standard Time (UTC−7) year-round.
const gilbertOffsetHours = -7;
const dayMs = 86_400_000;

const services = [
  { day: 'Saturday', weekday: 6, startMinutes: [16 * 60] },
  { day: 'Sunday', weekday: 0, startMinutes: [9 * 60, 10 * 60 + 30] },
];

function clockTime(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return (hours % 12 || 12) + ':' + String(minutes % 60).padStart(2, '0');
}

export const weekendSchedule = services.map(({ day, startMinutes }) => ({
  day,
  times: startMinutes.map((minutes, index) => {
    const suffix = minutes < 720 ? 'AM' : 'PM';
    const next = startMinutes[index + 1];
    const shareSuffix = next !== undefined && (next < 720) === (minutes < 720);
    return clockTime(minutes) + (shareSuffix ? '' : ' ' + suffix);
  }).join(' & '),
}));

export function nextWeekendService(now: number) {
  const local = new Date(now + gilbertOffsetHours * 3_600_000);
  const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate(), -gilbertOffsetHours);
  let next = Infinity;
  for (const { weekday, startMinutes } of services) {
    const daysAhead = (weekday - local.getUTCDay() + 7) % 7;
    for (const minutes of startMinutes) {
      let start = midnight + daysAhead * dayMs + minutes * 60_000;
      if (start <= now) start += 7 * dayMs;
      next = Math.min(next, start);
    }
  }
  return next;
}
