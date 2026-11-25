const prisma = require('../config/db');

const withCourse = { course: { select: { id: true, code: true, title: true } } };

const AssignmentModel = {
  findAll(teacherId) {
    return prisma.assignment.findMany({
      where: teacherId ? { teacherId } : undefined,
      include: { ...withCourse, teacher: { select: { id: true, name: true } } },
      orderBy: [{ teacherId: 'asc' }, { day: 'asc' }, { startPeriod: 'asc' }],
    });
  },

  findByTeacher(teacherId, db = prisma) {
    return db.assignment.findMany({ where: { teacherId }, include: withCourse });
  },

  findAllForScheduling(db = prisma) {
    return db.assignment.findMany({ orderBy: [{ periods: 'desc' }, { id: 'asc' }] });
  },

  findById(id) {
    return prisma.assignment.findUnique({ where: { id }, include: withCourse });
  },

  create(data, db = prisma) {
    return db.assignment.create({ data, include: withCourse });
  },

  update(id, data, db = prisma) {
    return db.assignment.update({ where: { id }, data, include: withCourse });
  },

  remove(id) {
    return prisma.assignment.delete({ where: { id } });
  },

  clearAllPlacements() {
    return prisma.assignment.updateMany({ data: { day: null, startPeriod: null } });
  },
};

module.exports = AssignmentModel;
