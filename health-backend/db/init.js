/**
 * SQLite 数据库初始化 - 使用 sql.js（纯 JS 实现，无需编译）
 * 参照 dp.md 6.2 节本地后端数据存储方案
 */

const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '../db/health.db');

let db = null;
let SQL = null;

// 初始化数据库
async function initDb() {
  SQL = await initSqlJs();

  // 尝试加载已有数据库文件
  if (fs.existsSync(DB_PATH)) {
    try {
      const buffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(buffer);
      console.log('[DB] 已加载已有数据库');
    } catch (e) {
      console.warn('[DB] 加载数据库失败，将创建新数据库:', e.message);
      db = new SQL.Database();
    }
  } else {
    db = new SQL.Database();
    console.log('[DB] 创建新数据库');
  }

  initTables();
  saveDb(); // 首次创建后保存文件
  return db;
}

// 保存数据库到文件
function saveDb() {
  if (!db) return;
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  } catch (e) {
    console.error('[DB] 保存数据库失败:', e.message);
  }
}

// 初始化表
function initTables() {
  // 血压记录表
  db.run(`
    CREATE TABLE IF NOT EXISTS blood_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      systolic INTEGER NOT NULL,
      diastolic INTEGER NOT NULL,
      time TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `);

  // 血糖记录表
  db.run(`
    CREATE TABLE IF NOT EXISTS sugar_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      time TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `);

  // 用药提醒表
  db.run(`
    CREATE TABLE IF NOT EXISTS medicine_reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      time TEXT NOT NULL,
      dosage TEXT NOT NULL,
      frequency TEXT NOT NULL,
      enabled INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `);

  // 紧急联系人表
  db.run(`
    CREATE TABLE IF NOT EXISTS emergency_contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      relation TEXT NOT NULL,
      phone TEXT NOT NULL,
      is_default INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `);

  // 求助记录表
  db.run(`
    CREATE TABLE IF NOT EXISTS urgency_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contact_id INTEGER,
      contact_name TEXT,
      method TEXT,
      time TEXT,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `);

  console.log('[DB] 数据库表初始化完成');
}

function getDb() {
  if (!db) throw new Error('数据库未初始化，请先调用 initDb()');
  return db;
}

// 封装查询方法（方便使用）
function all(sql, params = []) {
  try {
    const stmt = db.prepare(sql);
    if (params.length > 0) stmt.bind(params);
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  } catch (e) {
    console.error('[DB] 查询失败:', sql, e.message);
    return [];
  }
}

function run(sql, params = []) {
  try {
    db.run(sql, params);
    saveDb();
    return { lastInsertRowid: db.exec("SELECT last_insert_rowid()")[0]?.values[0]?.[0] || 0 };
  } catch (e) {
    console.error('[DB] 执行失败:', sql, e.message);
    throw e;
  }
}

module.exports = { initDb, getDb, all, run, saveDb };
