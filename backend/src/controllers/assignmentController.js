const AssignmentModel = require('../models/assignmentModel');
const SettingModel = require('../models/settingModel');
const HttpError = require('../utils/HttpError');
const { findCourse } = require('./courseController');
const { placeForTeacher } = require('../services/scheduler');
const { periodsPerDay } = require('../utils/time');
const { parseId } = require('../utils/validate');

const parsePeriods = async (value) => {
  const periods = Number(value);
  const max = periodsPerDay(await SettingModel.get());
  if (!Number.isInteger(periods) || periods < 1 || periods > max) {
    throw new HttpError(400, `Periods must be a whole number from 1 to ${max}`);
  }
  return periods;
};

const findAssignment = async (id) => {
  const assignment = await AssignmentModel.findById(parseId(id, 'assignment id'));
  if (!assignment) throw new HttpError(404, 'Assignment not found');
  return assignment;
};

const noSlot = () =>
  new HttpError(409, 'This teacher has no free block of that many consecutive periods left this week');

exports.list = async (req, res) => {
  const teacherId = req.query.teacherId ? parseId(req.query.teacherId, 'teacher id') : undefined;
  res.json({ assignments: await AssignmentModel.findAll(teacherId) });
};

exports.show = async (req, res) => {
  res.json({ assignment: await findAssignment(req.params.id) });
};

exports.create = async (req, res) => {
  const course = await findCourse(req.body.courseId);
  const periods = await parsePeriods(req.body.periods);
  const assignment = await placeForTeacher(
    { teacherId: course.teacherId, courseId: course.id, periods },
    (slot, tx) =>
      AssignmentModel.create({ courseId: course.id, teacherId: course.teacherId, periods, ...slot }, tx)
  );
  if (!assignment) throw noSlot();

  res.status(201).json({ assignment });
};

exports.update = async (req, res) => {
  const existing = await findAssignment(req.params.id);
  const periods = await parsePeriods(req.body.periods);
  const assignment = await placeForTeacher(
    { teacherId: existing.teacherId, courseId: existing.courseId, periods, excludeId: existing.id },
    (slot, tx) => AssignmentModel.update(existing.id, { periods, ...slot }, tx)
  );
  if (!assignment) throw noSlot();

  res.json({ assignment });
};

exports.remove = async (req, res) => {
  const existing = await findAssignment(req.params.id);
  await AssignmentModel.remove(existing.id);
  res.status(204).end();
};
