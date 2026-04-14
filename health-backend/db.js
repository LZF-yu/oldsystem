/**
 * SQLite 数据库初始化与操作封装
 * 技术方案: sql.js（纯 JavaScript 实现，跨平台无需编译）
 * 数据文件: data/health.db
 */

const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DB_DIR, 'health.db');

// 确保 data 目录存在
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

let db = null;
let SQL = null;

// 初始化 SQL.js 并加载数据库
async function initDatabase() {
  if (db) return db;

  SQL = await initSqlJs();

  // 尝试从文件加载已有数据库
  if (fs.existsSync(DB_PATH)) {
    try {
      const buffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(buffer);
      console.log('[DB] 从文件加载已有数据库:', DB_PATH);
    } catch (err) {
      console.warn('[DB] 加载数据库文件失败，将创建新数据库:', err.message);
      db = new SQL.Database();
    }
  } else {
    db = new SQL.Database();
    console.log('[DB] 创建新数据库:', DB_PATH);
  }

  initSchema();
  return db;
}

// 同步初始化（供 server.js 启动时调用）
function initDatabaseSync() {
  return new Promise((resolve, reject) => {
    initSqlJs().then(SqlJs => {
      SQL = SqlJs;

      if (fs.existsSync(DB_PATH)) {
        try {
          const buffer = fs.readFileSync(DB_PATH);
          db = new SQL.Database(buffer);
          console.log('[DB] 从文件加载已有数据库:', DB_PATH);
        } catch (err) {
          console.warn('[DB] 加载失败，创建新数据库:', err.message);
          db = new SQL.Database();
        }
      } else {
        db = new SQL.Database();
        console.log('[DB] 创建新数据库:', DB_PATH);
      }

      initSchema();
      resolve(db);
    }).catch(reject);
  });
}

function initSchema() {
  const database = db;

  database.run(`
    CREATE TABLE IF NOT EXISTS blood_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      systolic INTEGER NOT NULL,
      diastolic INTEGER NOT NULL,
      time TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS sugar_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      value REAL NOT NULL,
      time TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS medicine_reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      time TEXT NOT NULL,
      dosage TEXT NOT NULL,
      frequency INTEGER DEFAULT 1,
      enabled INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS emergency_contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      relation TEXT NOT NULL,
      phone TEXT NOT NULL,
      is_default INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS urgency_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      contact_id INTEGER,
      contact_name TEXT NOT NULL,
      method TEXT NOT NULL,
      time TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `);

  saveDb();
  console.log('[DB] 数据库表初始化完成');
}

// 保存数据库到文件
function saveDb() {
  if (!db) return;
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  } catch (err) {
    console.error('[DB] 保存数据库文件失败:', err.message);
  }
}

// 获取数据库实例
function getDb() {
  return db;
}

// 获取单行结果（类似 better-sqlite3 的 .get()）
function dbGet(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  if (stmt.step()) {
    const row = stmt.getAsObject();
    stmt.free();
    return row;
  }
  stmt.free();
  return null;
}

// 获取所有行（类似 better-sqlite3 的 .all()）
function dbAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// 执行写入（类似 better-sqlite3 的 .run()）
function dbRun(sql, params = []) {
  db.run(sql, params);
  saveDb();
  return {
    lastInsertRowid: dbGet('SELECT last_insert_rowid() as id')?.id || 0,
    changes: dbGet('SELECT changes() as c')?.c || 0
  };
}

// 事务执行
function dbExec(fn) {
  db.run('BEGIN TRANSACTION');
  try {
    fn();
    db.run('COMMIT');
    saveDb();
  } catch (err) {
    db.run('ROLLBACK');
    throw err;
  }
}

// 关闭数据库
function closeDb() {
  if (db) {
    saveDb();
    db.close();
    db = null;
    console.log('[DB] 数据库已关闭');
  }
}

module.exports = {
  initDatabase,
  initDatabaseSync,
  getDb,
  dbGet,
  dbAll,
  dbRun,
  dbExec,
  saveDb,
  closeDb
};
