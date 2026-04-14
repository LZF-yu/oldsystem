# 健康守护小程序 - 本地后端服务

Node.js + Express + SQLite（sql.js，纯 JavaScript 实现，无需编译环境）

## 快速启动

### 方式一：双击运行（Windows）

```
双击 "启动后端.bat"
```

### 方式二：命令行

```bash
cd e:\oldsystem\health-backend
npm start
```

### 方式三：开发模式（热重载）

```bash
npm run dev
```

## 访问地址

| 环境 | 地址 |
|------|------|
| 本地 | http://127.0.0.1:3000 |
| 局域网（手机测试） | http://`<本机IP>`:3000 |

查看本机 IP：`ipconfig`，找 IPv4 地址。

## 健康检查

```
GET http://127.0.0.1:3000/api/health
```

响应：`{"code":200,"msg":"后端服务运行正常","time":"..."}`

## 接口列表

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/blood` | 添加血压记录 |
| GET | `/api/blood` | 查询血压记录（?date=2026-04-12） |
| DELETE | `/api/blood/:id` | 删除血压记录 |
| POST | `/api/sugar` | 添加血糖记录 |
| GET | `/api/sugar` | 查询血糖记录 |
| DELETE | `/api/sugar/:id` | 删除血糖记录 |
| POST | `/api/medicine` | 添加用药提醒 |
| GET | `/api/medicine` | 查询用药提醒 |
| DELETE | `/api/medicine/:id` | 删除用药提醒 |
| POST | `/api/contact` | 添加紧急联系人 |
| GET | `/api/contact` | 查询紧急联系人 |
| DELETE | `/api/contact/:id` | 删除紧急联系人 |
| POST | `/api/urgency-log` | 记录求助 |
| GET | `/api/urgency-log` | 查询求助记录 |
| GET | `/api/export` | 导出数据（返回 txt 文件） |
| POST | `/api/import` | 导入数据（JSON 格式） |

## 数据文件

数据库存储在 `data/health.db`，程序启动时自动创建。

## 手机端测试说明

微信开发者工具勾选"不校验合法域名"后，可直接访问本机后端。

真机测试需要：
1. 确保手机和电脑在同一局域网
2. 将 `utils/api.js` 中的 `BASE_URL` 改为本机局域网 IP（如 `http://192.168.x.x:3000`）
3. 微信开发者工具勾选"不校验..."（仅限开发测试）
