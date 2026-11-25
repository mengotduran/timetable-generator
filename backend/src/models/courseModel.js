const prisma = require('../config/db');

const CourseModel = {
  findByTeacher(teacherId) {
    return prisma.course.findMany({ where: { teacherId }, orderBy: { code: 'asc' } });
  },

  findById(id) {
    return prisma.course.findUnique({ where: { id }, include: { teacher: true } });
  },

  findByCode(teacherId, code) {
    return prisma.course.findUnique({ where: { teacherId_code: { teacherId, code } } });
  },

  create(data) {
    return prisma.course.create({ data });
  },

  update(id, data) {
    return prisma.course.update({ where: { id }, data });
  },

  remove(id) {
    return prisma.course.delete({ where: { id } });
  },
};

module.exports = CourseModel;
