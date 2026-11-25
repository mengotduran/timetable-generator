const SettingModel = require('../models/settingModel');
const HttpError = require('../utils/HttpError');
const { WEEK, updateSettingsAndRegenerate } = require('../services/scheduler');
const { TIME_PATTERN, toMinutes, periodsPerDay, buildPeriods } = require('../utils/time');

exports.show = async (req, res) => {
  const settings = await SettingModel.get();
  res.json({ settings, periods: buildPeriods(settings) });
};

exports.update = async (req, res) => {
  const current = await SettingModel.get();
  const next = {
    dayStart: req.body.dayStart ?? current.dayStart,
    dayEnd: req.body.dayEnd ?? current.dayEnd,
    periodMinutes: req.body.periodMinutes ?? current.periodMinutes,
    days: req.body.days ?? current.days,
  };

  if (!TIME_PATTERN.test(next.dayStart) || !TIME_PATTERN.test(next.dayEnd)) {
    throw new HttpError(400, 'Times must use the 24-hour HH:MM format, e.g. 16:00');
  }
  if (toMinutes(next.dayEnd) <= toMinutes(next.dayStart)) {
    throw new HttpError(400, 'The day must end after it starts');
  }
  if (!Number.isInteger(next.periodMinutes) || next.periodMinutes < 15 || next.periodMinutes > 300) {
    throw new HttpError(400, 'Period length must be between 15 and 300 minutes');
  }
  if (periodsPerDay(next) < 1) {
    throw new HttpError(400, 'At least one period must fit between the start and end time');
  }
  if (!Array.isArray(next.days) || !next.days.length || next.days.some((d) => !WEEK.includes(d))) {
    throw new HttpError(400, `Days must be a non-empty list of: ${WEEK.join(', ')}`);
  }

  const { settings, regenerated } = await updateSettingsAndRegenerate({
    ...next,
    days: [...new Set(next.days)],
  });

  res.json({ settings, periods: buildPeriods(settings), regenerated });
};
