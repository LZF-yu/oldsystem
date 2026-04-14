/**
 * 血糖数据路由
 */

const express = require('express');
const router = express.Router();
const { all, run } = require('../db/init');

router.post('/', (req, res) => {
  try {
    const { type, value, time } = req.body;
    if (!type || value === undefined) {
      return res.status(400).json({ code: 400, msg: '缺少血糖数据' });
    }
    run(
      'INSERT INTO sugar_records (type, value, time) VALUES (?, ?, ?)',
      [type, value, time || new Date().toISOString()]
    );
    res.json({ code: 200, msg: '保存成功' });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

router.get('/', (req, res) => {
  try {
    let records;
    if (req.query.date) {
      records = all("SELECT * FROM sugar_records WHERE time LIKE ? ORDER BY time DESC", [req.query.date + '%']);
    } else {
      records = all('SELECT * FROM sugar_records ORDER BY time DESC LIMIT 30');
    }
    res.json({ code: 200, data: records });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

module.exports = router;
