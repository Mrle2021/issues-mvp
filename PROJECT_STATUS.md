# bissues-mvp 项目状态与维护记录

> 检查日期：2026-10-11
> 项目名称：施工队项目管理 SaaS — 问题与整改台账
> 代码仓库：https://github.com/Mrle2021/issues-mvp

## 当前定位

这是一个 React + TypeScript + Vite + Ant Design 的中文 Web MVP。

- 已有：问题列表、问题详情、新建问题、整改提交、复验通过/驳回、状态时间线、角色预览。
- 仍为原型：页面当前通过 `services/api.ts` 中的内存模拟数据运行；刷新后不保证保留新增数据。
- 尚未完成：项目管理页、工作台、后端持久化、真实登录与权限、文件上传存储、完备筛选查询。
- Supabase：`services/api.ts` 中的 `transitionIssue` 是实验性接口，尚未连接 UI；它分别写日志及状态，不是原子事务。正式投产前需设计鉴权、数据库约束与事务/RPC。

## 本地启动

```bash
cd /Users/wer/Desktop/bissues-mvp
npm ci
npm run dev
```

浏览器打开 http://127.0.0.1:3000/ ，页面入口为 `#/issues`。

验证方式：

```bash
./node_modules/.bin/tsc --noEmit
npm run build
```

## 环境变量及安全

- `.env.local` 是私密本地配置，已被 `.gitignore` 中的 `*.local` 排除；**不要提交或复制到公开仓库**。
- Supabase 客户端通过 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY` 延迟初始化；模拟数据页面不依赖该配置。
- `VITE_*` 类型的浏览器变量不是服务端秘密，不能放入 service-role 密钥或私人凭证。
- 已移除无实际用途的 Gemini 密钥前端注入设置；开发服务器默认仅绑定本机 `127.0.0.1`。
- 本项目 GitHub 仓库为公开仓库，发布前务必检查敏感信息。

## 2026-10-11 本地保护与修复

- 变更前的 `services/api.ts` 及未提交补丁保存在 `.local-backups/pre-repair-2026-10-11/`。
- 备份路径通过本地 `.git/info/exclude` 忽略，不会随普通 Git 提交上传。
- 保留原本50行 Supabase 状态流转逻辑，新增 `services/supabaseClient.ts`，安装所需 Supabase JS 依赖，补充 Vite 环境变量类型声明。
- 移除失效的 `index.css` 入口引用。
- 原有 README 保留，便于追溯项目起点。

## 后续优先事项

1. 验证模拟流程与表单交互（筛选、提交、复验、附件）。
2. 确定 Supabase 表结构、RLS、鉴权和事务机制，再接入页面。
3. 建立自动化测试与 GitHub Actions；完成可重复的部署流程。
4. 统一整理项目目录后，再移动整个 Git 仓库；移动前先检查 Git 备份。
