const prisma = require('../config/db');
const AssignmentModel = require('../models/assignmentModel');
const SettingModel = require('../models/settingModel');
const { periodsPerDay } = require('../utils/time');

const WEEK = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

const activeDays = (settings) => WEEK.filter((day) => settings.days.includes(day));

// Picks the free block of consecutive periods that spreads the teacher's week the most:
// days without this course first, then the least busy day, then the earliest slot.
const findSlot = (settings, placed, { periods, courseId }) => {
  const perDay = periodsPerDay(settings);
  if (periods > perDay) return null;

  const days = activeDays(settings);
  const busy = Object.fromEntries(days.map((day) => [day, Array(perDay).fill(false)]));
  const courseDays = new Set();

  for (const item of placed) {
    if (!busy[item.day]) continue;
    for (let p = item.startPeriod - 1; p < item.startPeriod - 1 + item.periods && p < perDay; p++) {
      busy[item.day][p] = true;
    }
    if (item.courseId === courseId) courseDays.add(item.day);
  }

  const candidates = [];
  days.forEach((day, dayIndex) => {
    const load = busy[day].filter(Boolean).length;
    for (let start = 0; start + periods <= perDay; start++) {
      if (busy[day].slice(start, start + periods).every((taken) => !taken)) {
        candidates.push({ day, start, dayIndex, load, repeat: courseDays.has(day) ? 1 : 0 });
      }
    }
  });

  candidates.sort(
    (a, b) => a.repeat - b.repeat || a.load - b.load || a.dayIndex - b.dayIndex || a.start - b.start
  );

  const best = candidates[0];
  return best ? { day: best.day, startPeriod: best.start + 1 } : null;
};

// Advisory locks stop two requests from claiming the same free block. A placement holds its
// teacher's lock and a shared "all teachers" lock; a regeneration holds that one exclusively.
const LOCK_ALL = 1;
const LOCK_TEACHER = 2;
const TRANSACTION_OPTIONS = { maxWait: 10000, timeout: 60000 };

const lockTeacher = async (tx, teacherId) => {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock_shared(${LOCK_ALL}::int, 0)`;
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(${LOCK_TEACHER}::int, ${teacherId}::int)`;
};

const lockAll = (tx) => tx.$executeRaw`SELECT pg_advisory_xact_lock(${LOCK_ALL}::int, 0)`;

// Finds a slot and saves it in one transaction while the teacher's week is locked.
// `save(slot, tx)` writes the assignment; returns its result, or null when nothing fits.
const placeForTeacher = ({ teacherId, courseId, periods, excludeId }, save) =>
  prisma.$transaction(async (tx) => {
    await lockTeacher(tx, teacherId);
    const settings = await SettingModel.get(tx);
    const placed = (await AssignmentModel.findByTeacher(teacherId, tx)).filter(
      (item) => item.id !== excludeId && item.day
    );
    const slot = findSlot(settings, placed, { periods, courseId });
    return slot ? save(slot, tx) : null;
  }, TRANSACTION_OPTIONS);

const placeAll = async (tx, settings) => {
  const assignments = await AssignmentModel.findAllForScheduling(tx);
  const placedByTeacher = {};
  const unplaced = [];

  for (const item of assignments) {
    const placed = (placedByTeacher[item.teacherId] ||= []);
    const slot = findSlot(settings, placed, item);
    if (slot) placed.push({ ...item, ...slot });
    else unplaced.push(item.id);
    await tx.assignment.update({
      where: { id: item.id },
      data: slot || { day: null, startPeriod: null },
    });
  }

  return { placed: assignments.length - unplaced.length, unplaced };
};

const regenerateAll = () =>
  prisma.$transaction(async (tx) => {
    await lockAll(tx);
    return placeAll(tx, await SettingModel.get(tx));
  }, TRANSACTION_OPTIONS);

// Saves new day settings and re-places every assignment under the same lock, so no placement
// can slip in between using a half-applied configuration.
const updateSettingsAndRegenerate = (data) =>
  prisma.$transaction(async (tx) => {
    await lockAll(tx);
    const settings = await SettingModel.update(data, tx);
    return { settings, regenerated: await placeAll(tx, settings) };
  }, TRANSACTION_OPTIONS);

module.exports = {
  WEEK,
  activeDays,
  findSlot,
  placeForTeacher,
  regenerateAll,
  updateSettingsAndRegenerate,
};
