# 小源杂货铺启动说明

这是一个带 MySQL 持久化的即时零售演示平台。管理端可以新增店铺种类、店铺、店铺商品，并支持分类、店铺、商品上下架。

## 1. 初始化 MySQL

在 MySQL 中执行：

```sql
SOURCE C:/Users/Administrator/Documents/wangye/schema.sql;
```

如果你的 MySQL 不支持 `SOURCE`，可以打开 `schema.sql`，复制全部 SQL 到 MySQL 客户端执行。

## 2. 安装依赖

```bash
npm install
```

## 3. 配置数据库

默认连接配置在 `server.js`：

- host: `127.0.0.1`
- port: `3306`
- user: `root`
- password: `123456`
- database: `xiaoyuan_shop`

如需修改，可用环境变量覆盖，例如：

```bash
set DB_USER=root
set DB_PASSWORD=你的密码
set DB_NAME=xiaoyuan_shop
```

## 4. 启动网站

```bash
npm start
```

浏览器访问：

```text
http://localhost:3000
```

管理员账号：

```text
账号：admin
密码：12345678
```

注意：需要通过 `http://localhost:3000` 打开网页，管理端新增和下架功能才会写入 MySQL。直接双击 `index.html` 只能使用前端静态兜底数据。

## 5. 部署到公网

推荐使用 Railway 部署，因为这个项目需要 Node.js 后端和 MySQL 数据库。

### Railway 部署步骤

1. 注册并登录 Railway。
2. 新建 Project，选择从 GitHub 仓库部署本项目。
3. 在同一个 Project 中添加 MySQL 数据库。
4. Railway 会自动给 Node 服务注入 `MYSQLHOST`、`MYSQLPORT`、`MYSQLUSER`、`MYSQLPASSWORD`、`MYSQLDATABASE` 等环境变量。
5. Node 服务启动命令使用：

```bash
npm start
```

6. 部署完成后，在 Railway 的 Node 服务里生成公开域名。
7. 访问 Railway 生成的网址即可使用网站。

线上第一次启动时，`server.js` 会自动创建 MySQL 表并写入默认分类、店铺和商品数据，不需要手动导入 `schema.sql`。
