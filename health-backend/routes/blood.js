/**
 * 血压数据路由
 */

const express = require('express');
const router = express.Router();
const { all, run } = require('../db/init');

// POST /api/blood - 添加血压记录
router.post('/', (req, res) => {
  try {
    const { systolic, diastolic, time } = req.body;
    if (!systolic || !diastolic) {
      return res.status(400).json({ code: 400, msg: '缺少血压数据' });
    }
    run(
      'INSERT INTO blood_records (systolic, diastolic, time) VALUES (?, ?, ?)',
      [systolic, diastolic, time || new Date().toISOString()]
    );
    res.json({ code: 200, msg: '保存成功' });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

// GET /api/blood - 查询血压记录
router.get('/', (req, res) => {
  try {
    let records;
    if (req.query.date) {
      records = all("SELECT * FROM blood_records WHERE time LIKE ? ORDER BY time DESC", [req.query.date + '%']);
    } else {
      records = all('SELECT * FROM blood_records ORDER BY time DESC LIMIT 30');
    }
    res.json({ code: 200, data: records });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

module.exports = router;
