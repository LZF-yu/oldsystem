/**
 * 紧急联系人路由
 */

const express = require('express');
const router = express.Router();
const { all, run } = require('../db/init');

router.post('/', (req, res) => {
  try {
    const { name, relation, phone } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ code: 400, msg: '缺少联系人信息' });
    }
    const count = all('SELECT COUNT(*) as count FROM emergency_contacts');
    if (count[0]?.count >= 3) {
      return res.status(400).json({ code: 400, msg: '最多添加3名紧急联系人' });
    }
    run(
      'INSERT INTO emergency_contacts (name, relation, phone) VALUES (?, ?, ?)',
      [name, relation || '', phone]
    );
    res.json({ code: 200, msg: '添加成功' });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

router.get('/', (req, res) => {
  try {
    const records = all('SELECT * FROM emergency_contacts ORDER BY created_at ASC');
    res.json({ code: 200, data: records });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  try {
    run('DELETE FROM emergency_contacts WHERE id = ?', [parseInt(req.params.id)]);
    res.json({ code: 200, msg: '删除成功' });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

module.exports = router;
