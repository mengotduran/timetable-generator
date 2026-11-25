const TeacherModel = require('../models/teacherModel');
const { findTeacher } = require('./teacherController');
const { buildTimetable } = require('../services/timetableService');
const { regenerateAll } = require('../services/scheduler');

exports.forTeacher = async (req, res) => {
  const teacher = await findTeacher(req.params.teacherId);
  res.json({ timetable: await buildTimetable(teacher) });
};

exports.all = async (req, res) => {
  const teachers = await TeacherModel.findAll();
  const timetables = [];
  for (const teacher of teachers) timetables.push(await buildTimetable(teacher));
  res.json({ timetables });
};

exports.regenerate = async (req, res) => {
  res.json({ regenerated: await regenerateAll() });
};
