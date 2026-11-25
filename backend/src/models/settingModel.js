const prisma = require('../config/db');

const SettingModel = {
  get(db = prisma) {
    return db.setting.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  },

  update(data, db = prisma) {
    return db.setting.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  },
};

module.exports = SettingModel;
