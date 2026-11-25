const TeacherModel = require('../models/teacherModel');
const HttpError = require('../utils/HttpError');
const { parseId, requiredText, optionalText, optionalEmail } = require('../utils/validate');

const findTeacher = async (id) => {
  const teacher = await TeacherModel.findById(parseId(id, 'teacher id'));
  if (!teacher) throw new HttpError(404, 'Teacher not found');
  return teacher;
};

const parseCourses = (courses = []) => {
  if (!Array.isArray(courses)) throw new HttpError(400, 'Courses must be a list');
  const parsed = courses.map((course) => ({
    code: requiredText(course?.code, 'Course code').toUpperCase(),
    title: requiredText(course?.title, 'Course title'),
  }));
  if (new Set(parsed.map((c) => c.code)).size !== parsed.length) {
    throw new HttpError(400, 'Each course code can only appear once per teacher');
  }
  return parsed;
};

exports.list = async (req, res) => {
  res.json({ teachers: await TeacherModel.findAll(req.query.search?.trim()) });
};

exports.show = async (req, res) => {
  res.json({ teacher: await findTeacher(req.params.id) });
};

exports.create = async (req, res) => {
  const teacher = await TeacherModel.create({
    name: requiredText(req.body.name, 'Name'),
    email: optionalEmail(req.body.email),
    phone: optionalText(req.body.phone),
    courses: parseCourses(req.body.courses),
  });
  res.status(201).json({ teacher });
};

exports.update = async (req, res) => {
  const existing = await findTeacher(req.params.id);
  const data = {};
  if (req.body.name !== undefined) data.name = requiredText(req.body.name, 'Name');
  if (req.body.email !== undefined) data.email = optionalEmail(req.body.email);
  if (req.body.phone !== undefined) data.phone = optionalText(req.body.phone);

  res.json({ teacher: await TeacherModel.update(existing.id, data) });
};

exports.remove = async (req, res) => {
  const existing = await findTeacher(req.params.id);
  await TeacherModel.remove(existing.id);
  res.status(204).end();
};

exports.findTeacher = findTeacher;
