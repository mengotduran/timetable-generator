const CourseModel = require('../models/courseModel');
const HttpError = require('../utils/HttpError');
const { findTeacher } = require('./teacherController');
const { parseId, requiredText } = require('../utils/validate');

const findCourse = async (id) => {
  const course = await CourseModel.findById(parseId(id, 'course id'));
  if (!course) throw new HttpError(404, 'Course not found');
  return course;
};

exports.listForTeacher = async (req, res) => {
  const teacher = await findTeacher(req.params.teacherId);
  res.json({ courses: await CourseModel.findByTeacher(teacher.id) });
};

exports.createForTeacher = async (req, res) => {
  const teacher = await findTeacher(req.params.teacherId);
  const course = await CourseModel.create({
    teacherId: teacher.id,
    code: requiredText(req.body.code, 'Course code').toUpperCase(),
    title: requiredText(req.body.title, 'Course title'),
  });
  res.status(201).json({ course });
};

exports.show = async (req, res) => {
  res.json({ course: await findCourse(req.params.id) });
};

exports.update = async (req, res) => {
  const existing = await findCourse(req.params.id);
  const data = {};
  if (req.body.code !== undefined) data.code = requiredText(req.body.code, 'Course code').toUpperCase();
  if (req.body.title !== undefined) data.title = requiredText(req.body.title, 'Course title');

  res.json({ course: await CourseModel.update(existing.id, data) });
};

exports.remove = async (req, res) => {
  const existing = await findCourse(req.params.id);
  await CourseModel.remove(existing.id);
  res.status(204).end();
};

exports.findCourse = findCourse;
