/**
 * 用药提醒路由
 */

const express = require('express');
const router = express.Router();
const { all, run } = require('../db/init');

router.post('/', (req, res) => {
  try {
    const { name, time, dosage, frequency } = req.body;
    if (!name || !time) {
      return res.status(400).json({ code: 400, msg: '缺少提醒数据' });
    }
    run(
      'INSERT INTO medicine_reminders (name, time, dosage, frequency) VALUES (?, ?, ?, ?)',
      [name, time, dosage || '', frequency || '1']
    );
    res.json({ code: 200, msg: '添加成功' });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

router.get('/', (req, res) => {
  try {
    const records = all('SELECT * FROM medicine_reminders ORDER BY created_at DESC');
    res.json({ code: 200, data: records });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    run('DELETE FROM medicine_reminders WHERE id = ?', [parseInt(req.params.id)]);
    res.json({ code: 200, msg: '删除成功' });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

module.exports = router;
