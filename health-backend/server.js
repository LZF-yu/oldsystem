/**
 * 健康小程序本地后端服务
 * 技术栈: Node.js + Express + sql.js（纯 JS，无需编译）
 * 端口: 3000
 * 参照 dp.md 4.2节技术方案
 */

const express = require('express');
const cors = require('cors');
const { initDatabaseSync, dbGet, dbAll, dbRun, dbExec, saveDb, closeDb } = require('./db');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// 请求日志
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleString('zh-CN')}] ${req.method} ${req.url}`);
  next();
});

// ==================== 血压接口 ====================

app.post('/api/blood', (req, res) => {
  try {
    const { systolic, diastolic, time } = req.body;
    if (!systolic || !diastolic) {
      return res.status(400).json({ code: 400, msg: '缺少必填字段' });
    }
    const result = dbRun(
      'INSERT INTO blood_records (systolic, diastolic, time) VALUES (?, ?, ?)',
      [systolic, diastolic, time || new Date().toISOString()]
    );
    res.json({ code: 200, msg: '添加成功', id: result.lastInsertRowid });
  } catch (err) {
    console.error('[API] POST /api/blood 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

app.get('/api/blood', (req, res) => {
  try {
    const { date } = req.query;
    let rows;
    if (date) {
      rows = dbAll('SELECT * FROM blood_records WHERE time LIKE ? ORDER BY id DESC', [date + '%']);
    } else {
      rows = dbAll('SELECT * FROM blood_records ORDER BY id DESC');
    }
    res.json({ code: 200, data: rows });
  } catch (err) {
    console.error('[API] GET /api/blood 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

app.delete('/api/blood/:id', (req, res) => {
  try {
    dbRun('DELETE FROM blood_records WHERE id = ?', [req.params.id]);
    res.json({ code: 200, msg: '删除成功' });
  } catch (err) {
    console.error('[API] DELETE /api/blood 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

// ==================== 血糖接口 ====================

app.post('/api/sugar', (req, res) => {
  try {
    const { type, value, time } = req.body;
    if (!type || value === undefined) {
      return res.status(400).json({ code: 400, msg: '缺少必填字段' });
    }
    const result = dbRun(
      'INSERT INTO sugar_records (type, value, time) VALUES (?, ?, ?)',
      [type, value, time || new Date().toISOString()]
    );
    res.json({ code: 200, msg: '添加成功', id: result.lastInsertRowid });
  } catch (err) {
    console.error('[API] POST /api/sugar 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

app.get('/api/sugar', (req, res) => {
  try {
    const { date } = req.query;
    let rows;
    if (date) {
      rows = dbAll('SELECT * FROM sugar_records WHERE time LIKE ? ORDER BY id DESC', [date + '%']);
    } else {
      rows = dbAll('SELECT * FROM sugar_records ORDER BY id DESC');
    }
    res.json({ code: 200, data: rows });
  } catch (err) {
    console.error('[API] GET /api/sugar 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

app.delete('/api/sugar/:id', (req, res) => {
  try {
    dbRun('DELETE FROM sugar_records WHERE id = ?', [req.params.id]);
    res.json({ code: 200, msg: '删除成功' });
  } catch (err) {
    console.error('[API] DELETE /api/sugar 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

// ==================== 用药提醒接口 ====================

app.post('/api/medicine', (req, res) => {
  try {
    const { name, time, dosage, frequency, enabled } = req.body;
    if (!name || !time) {
      return res.status(400).json({ code: 400, msg: '缺少必填字段' });
    }
    const result = dbRun(
      'INSERT INTO medicine_reminders (name, time, dosage, frequency, enabled) VALUES (?, ?, ?, ?, ?)',
      [name, time, dosage || '', frequency || 1, enabled !== false ? 1 : 0]
    );
    res.json({ code: 200, msg: '添加成功', id: result.lastInsertRowid });
  } catch (err) {
    console.error('[API] POST /api/medicine 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

app.get('/api/medicine', (req, res) => {
  try {
    const rows = dbAll('SELECT * FROM medicine_reminders ORDER BY id DESC');
    res.json({ code: 200, data: rows });
  } catch (err) {
    console.error('[API] GET /api/medicine 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

app.delete('/api/medicine/:id', (req, res) => {
  try {
    dbRun('DELETE FROM medicine_reminders WHERE id = ?', [req.params.id]);
    res.json({ code: 200, msg: '删除成功' });
  } catch (err) {
    console.error('[API] DELETE /api/medicine 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

// ==================== 紧急联系人接口 ====================

app.post('/api/contact', (req, res) => {
  try {
    const { name, relation, phone } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ code: 400, msg: '缺少必填字段' });
    }
    const count = dbGet('SELECT COUNT(*) as c FROM emergency_contacts');
    const result = dbRun(
      'INSERT INTO emergency_contacts (name, relation, phone, is_default) VALUES (?, ?, ?, ?)',
      [name, relation || '', phone, count?.c === 0 ? 1 : 0]
    );
    res.json({ code: 200, msg: '添加成功', id: result.lastInsertRowid });
  } catch (err) {
    console.error('[API] POST /api/contact 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

app.get('/api/contact', (req, res) => {
  try {
    const rows = dbAll('SELECT * FROM emergency_contacts ORDER BY id DESC');
    res.json({ code: 200, data: rows });
  } catch (err) {
    console.error('[API] GET /api/contact 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

app.delete('/api/contact/:id', (req, res) => {
  try {
    dbRun('DELETE FROM emergency_contacts WHERE id = ?', [req.params.id]);
    res.json({ code: 200, msg: '删除成功' });
  } catch (err) {
    console.error('[API] DELETE /api/contact 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

// ==================== 求助记录接口 ====================

app.post('/api/urgency-log', (req, res) => {
  try {
    const { contactId, contactName, method, time } = req.body;
    const result = dbRun(
      'INSERT INTO urgency_logs (contact_id, contact_name, method, time) VALUES (?, ?, ?, ?)',
      [contactId || null, contactName, method, time || new Date().toISOString()]
    );
    res.json({ code: 200, msg: '记录成功', id: result.lastInsertRowid });
  } catch (err) {
    console.error('[API] POST /api/urgency-log 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

app.get('/api/urgency-log', (req, res) => {
  try {
    const rows = dbAll('SELECT * FROM urgency_logs ORDER BY id DESC LIMIT 30');
    res.json({ code: 200, data: rows });
  } catch (err) {
    console.error('[API] GET /api/urgency-log 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

// ==================== 数据管理接口 ====================

// 导出数据为 txt 文件
app.get('/api/export', (req, res) => {
  try {
    const blood = dbAll('SELECT * FROM blood_records ORDER BY id DESC');
    const sugar = dbAll('SELECT * FROM sugar_records ORDER BY id DESC');
    const medicine = dbAll('SELECT * FROM medicine_reminders ORDER BY id DESC');
    const contacts = dbAll('SELECT * FROM emergency_contacts ORDER BY id DESC');
    const logs = dbAll('SELECT * FROM urgency_logs ORDER BY id DESC LIMIT 30');

    let content = '=====================================\n';
    content += '   健康守护 - 健康数据导出\n';
    content += `   导出时间：${new Date().toLocaleString('zh-CN')}\n`;
    content += '=====================================\n\n';

    if (blood.length > 0) {
      content += '【血压记录】\n';
      blood.forEach(r => {
        content += `  ${r.created_at}  收缩压 ${r.systolic} / 舒张压 ${r.diastolic} mmHg\n`;
      });
      content += '\n';
    }

    if (sugar.length > 0) {
      content += '【血糖记录】\n';
      sugar.forEach(r => {
        content += `  ${r.created_at}  ${r.type === 'fasting' ? '空腹血糖' : '餐后血糖'} ${r.value} mmol/L\n`;
      });
      content += '\n';
    }

    if (medicine.length > 0) {
      content += '【用药提醒】\n';
      medicine.forEach(r => {
        content += `  ${r.name}  ${r.time}  ${r.dosage}  每日${r.frequency}次\n`;
      });
      content += '\n';
    }

    if (contacts.length > 0) {
      content += '【紧急联系人】\n';
      contacts.forEach(r => {
        content += `  ${r.name}（${r.relation}）${r.phone}\n`;
      });
      content += '\n';
    }

    if (logs.length > 0) {
      content += '【求助记录】\n';
      logs.forEach(r => {
        content += `  ${r.created_at}  ${r.contact_name}（${r.method === 'call' ? '拨打电话' : '发送短信'}）\n`;
      });
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=health_export_${Date.now()}.txt`);
    res.send(content);
  } catch (err) {
    console.error('[API] GET /api/export 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

// 导入数据
app.post('/api/import', (req, res) => {
  try {
    const data = req.body;
    dbExec(() => {
      if (Array.isArray(data.bloodData)) {
        dbRun('DELETE FROM blood_records');
        data.bloodData.forEach(r =>
          dbRun('INSERT INTO blood_records (systolic, diastolic, time) VALUES (?, ?, ?)',
            [r.systolic, r.diastolic, r.time])
        );
      }
      if (Array.isArray(data.sugarData)) {
        data.sugarData.forEach(r =>
          dbRun('INSERT INTO sugar_records (type, value, time) VALUES (?, ?, ?)',
            [r.type, r.value, r.time])
        );
      }
      if (Array.isArray(data.medicineData)) {
        data.medicineData.forEach(r =>
          dbRun('INSERT INTO medicine_reminders (name, time, dosage, frequency) VALUES (?, ?, ?, ?)',
            [r.name, r.time, r.dosage, r.frequency])
        );
      }
      if (Array.isArray(data.contactData)) {
        data.contactData.forEach(r =>
          dbRun('INSERT INTO emergency_contacts (name, relation, phone) VALUES (?, ?, ?)',
            [r.name, r.relation, r.phone])
        );
      }
    });
    res.json({ code: 200, msg: '导入成功' });
  } catch (err) {
    console.error('[API] POST /api/import 错误:', err);
    res.status(500).json({ code: 500, msg: '服务器错误，导入失败' });
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ code: 200, msg: '后端服务运行正常', time: new Date().toISOString() });
});

// 404
app.use((req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在' });
});

// 启动
async function start() {
  try {
    await initDatabaseSync();
    console.log('[Server] 数据库初始化完成');

    server = app.listen(PORT, '0.0.0.0', () => {
      console.log('=====================================');
      console.log('  健康守护小程序后端服务已启动');
      console.log(`  本地访问: http://127.0.0.1:${PORT}`);
      console.log(`  局域网:   http://<本机IP>:${PORT}`);
      console.log(`  启动时间: ${new Date().toLocaleString('zh-CN')}`);
      console.log('=====================================');
    });
  } catch (err) {
    console.error('[Server] 启动失败:', err);
    process.exit(1);
  }
}

let server;

process.on('SIGINT', () => {
  console.log('\n[Server] 正在关闭...');
  closeDb();
  if (server) server.close(() => {
    console.log('[Server] 服务已关闭');
    process.exit(0);
  });
});

start();

module.exports = app;
