const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const toTime = (minutes) => {
  const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
  return `${hours}:${String(minutes % 60).padStart(2, '0')}`;
};

const periodsPerDay = ({ dayStart, dayEnd, periodMinutes }) =>
  Math.floor((toMinutes(dayEnd) - toMinutes(dayStart)) / periodMinutes);

const buildPeriods = (settings) => {
  const start = toMinutes(settings.dayStart);
  return Array.from({ length: periodsPerDay(settings) }, (_, index) => ({
    period: index + 1,
    start: toTime(start + index * settings.periodMinutes),
    end: toTime(start + (index + 1) * settings.periodMinutes),
  }));
};

module.exports = { TIME_PATTERN, toMinutes, toTime, periodsPerDay, buildPeriods };
