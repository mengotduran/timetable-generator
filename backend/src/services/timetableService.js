const SettingModel = require('../models/settingModel');
const AssignmentModel = require('../models/assignmentModel');
const { activeDays } = require('./scheduler');
const { buildPeriods } = require('../utils/time');

const buildTimetable = async (teacher) => {
  const settings = await SettingModel.get();
  const periods = buildPeriods(settings);
  const assignments = await AssignmentModel.findByTeacher(teacher.id);

  const sessions = assignments
    .filter((item) => item.day)
    .map((item) => ({
      assignmentId: item.id,
      day: item.day,
      startPeriod: item.startPeriod,
      endPeriod: item.startPeriod + item.periods - 1,
      periods: item.periods,
      start: periods[item.startPeriod - 1]?.start,
      end: periods[item.startPeriod + item.periods - 2]?.end,
      course: item.course,
    }));

  const grid = activeDays(settings).map((day) => ({
    day,
    slots: periods.map((slot) => {
      const session = sessions.find(
        (s) => s.day === day && slot.period >= s.startPeriod && slot.period <= s.endPeriod
      );
      return { ...slot, session: session ? { assignmentId: session.assignmentId, course: session.course } : null };
    }),
  }));

  return {
    teacher: { id: teacher.id, name: teacher.name, email: teacher.email },
    settings: {
      dayStart: settings.dayStart,
      dayEnd: settings.dayEnd,
      periodMinutes: settings.periodMinutes,
      days: activeDays(settings),
    },
    periods,
    sessions,
    grid,
    unplaced: assignments
      .filter((item) => !item.day)
      .map((item) => ({ assignmentId: item.id, periods: item.periods, course: item.course })),
  };
};

module.exports = { buildTimetable };
