# English Studio

正式站点 https://english-studio-5si.pages.dev/ 使用 Cloudflare Pages 直接部署。代码有变化时，在 english-studio 目录运行 `node build.mjs && node --test records.test.mjs && wrangler pages deploy dist --project-name english-studio --branch main`。生产配置见 wrangler.json。D1 已初始化，ENGLISH_STUDIO_KEY 由 Pages Secret 管理，禁止写入代码。

已打包课程优先。新增课程由 /api/lessons 从公开仓库 LucianLei/lucian-studio 的 main 分支 english-studio/lessons 读取，提交记录也使用同一课程来源。首次读取的新课程会缓存在 D1 的 daily_lessons 表中。GitHub 不可用时仍可使用已打包和已缓存的课程。更新已打包课程需重新部署。只有课程和网页公开，学习记录需要密钥。页面底部设置密钥，仅当前浏览器会话有效。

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
