/**
 * 数据导出/导入路由
 */

const express = require('express');
const router = express.Router();
const { all, run } = require('../db/init');

router.get('/export', (req, res) => {
  try {
    const data = {
      bloodRecords: all('SELECT * FROM blood_records'),
      sugarRecords: all('SELECT * FROM sugar_records'),
      medicineReminders: all('SELECT * FROM medicine_reminders'),
      emergencyContacts: all('SELECT * FROM emergency_contacts'),
      urgencyLogs: all('SELECT * FROM urgency_logs'),
      exportedAt: new Date().toLocaleString('zh-CN')
    };
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=health_backup_${Date.now()}.txt`);
    res.send(JSON.stringify(data, null, 2));
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

router.post('/import', (req, res) => {
  try {
    const { bloodRecords, sugarRecords, medicineReminders, emergencyContacts } = req.body;

    if (bloodRecords) {
      for (const r of bloodRecords) {
        run('INSERT INTO blood_records (systolic, diastolic, time) VALUES (?, ?, ?)',
          [r.systolic, r.diastolic, r.time]);
      }
    }
    if (sugarRecords) {
      for (const r of sugarRecords) {
        run('INSERT INTO sugar_records (type, value, time) VALUES (?, ?, ?)',
          [r.type, r.value, r.time]);
      }
    }
    if (medicineReminders) {
      for (const r of medicineReminders) {
        run('INSERT INTO medicine_reminders (name, time, dosage, frequency) VALUES (?, ?, ?, ?)',
          [r.name, r.time, r.dosage, r.frequency]);
      }
    }
    if (emergencyContacts) {
      for (const r of emergencyContacts) {
        run('INSERT INTO emergency_contacts (name, relation, phone) VALUES (?, ?, ?)',
          [r.name, r.relation, r.phone]);
      }
    }

    res.json({ code: 200, msg: '导入成功' });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

module.exports = router;
