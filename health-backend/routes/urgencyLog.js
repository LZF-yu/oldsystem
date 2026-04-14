/**
 * 求助记录路由
 */

const express = require('express');
const router = express.Router();
const { all, run } = require('../db/init');

router.get('/', (req, res) => {
  try {
    const records = all('SELECT * FROM urgency_logs ORDER BY time DESC LIMIT 30');
    res.json({ code: 200, data: records });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

router.post('/', (req, res) => {
  try {
    const { contactId, contactName, method, time } = req.body;
    run(
      'INSERT INTO urgency_logs (contact_id, contact_name, method, time) VALUES (?, ?, ?, ?)',
      [contactId, contactName, method, time || new Date().toISOString()]
    );
    res.json({ code: 200, msg: '记录成功' });
  } catch (err) {
    res.status(500).json({ code: 500, msg: '服务器错误', error: err.message });
  }
});

module.exports = router;
