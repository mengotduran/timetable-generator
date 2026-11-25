const prisma = require('../config/db');

const withCourses = { courses: { orderBy: { code: 'asc' } } };

const TeacherModel = {
  findAll(search) {
    return prisma.teacher.findMany({
      where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
      include: withCourses,
      orderBy: { name: 'asc' },
    });
  },

  findById(id) {
    return prisma.teacher.findUnique({ where: { id }, include: withCourses });
  },

  findByEmail(email) {
    return prisma.teacher.findUnique({ where: { email } });
  },

  create({ courses = [], ...data }) {
    return prisma.teacher.create({
      data: { ...data, courses: { create: courses } },
      include: withCourses,
    });
  },

  update(id, data) {
    return prisma.teacher.update({ where: { id }, data, include: withCourses });
  },

  remove(id) {
    return prisma.teacher.delete({ where: { id } });
  },
};

module.exports = TeacherModel;
