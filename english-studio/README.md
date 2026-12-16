# English Studio

使用独立的 Cloudflare Pages 项目，连接 LucianLei/lucian-studio 的 main 分支。根目录为 `english-studio`，构建命令为 `node build.mjs`，输出目录为 `dist`。Pages 从根目录的 functions 自动编译接口。仅部署 dist 中的静态资源，数据库脚本和测试文件不对外发布。

在已有 D1 数据库 english-studio-db 执行 database/schema.sql，绑定生产环境变量 DB。配置随机长密钥 ENGLISH_STUDIO_KEY 为加密 Secret，重新部署。wrangler.local.json 仅供本地模拟。不要将真实密钥写入仓库。课程可公开阅读，学习记录接口为单人使用，持有密钥即可读写全部记录。如需整站私有，请为自定义域和 Pages 默认域配置 Cloudflare Access。

每日新增 lessons/YYYY-MM-DD.json，沿用 2026-12-16.json 的字段。按上海时间打开当天课程。浏览器自动保存本机记录，提交时同步到云端。同一天最后一次提交生效，换设备时请先恢复。旧快照在下次提交时写入分表。

## 本地验证

使用 Node.js 24 和 Wrangler 4，在当前目录依次运行

```sh
node build.mjs
node --test records.test.mjs
wrangler pages functions build --outfile=/tmp/english-studio-worker.js
wrangler d1 execute DB -c wrangler.local.json --local --file database/schema.sql
wrangler pages dev dist --d1 DB=00000000-0000-4000-8000-000000000001 --binding ENGLISH_STUDIO_KEY=test-only --port 8799
```

本地测试密钥只用于模拟。打开两个隔离的浏览器会话，选择同一天，分别设置测试密钥。在第一个会话答题打卡并提交，在第二个会话恢复，刷新核对答案和分钟数。
