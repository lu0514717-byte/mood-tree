# 📚 Supabase 设置指南

按照以下步骤设置后端数据库，让所有同学都能看到彼此的留言！

---

## 第一步：创建 Supabase 账户

1. 访问 [supabase.com](https://supabase.com)
2. 点击 "Start your project"
3. 使用 GitHub 账户登录（推荐）

---

## 第二步：创建新项目

1. 登录后，点击 "New Project"
2. 填写项目信息：
   - **Name**: `mood-tree` （或你喜欢的名字）
   - **Database Password**: 设置一个安全的密码（记住它！）
   - **Region**: 选择离你最近的区域（例如 `Singapore`）
3. 点击 "Create new project"
4. 等待项目创建完成（可能需要 1-2 分钟）

---

## 第三步：创建数据表

项目准备好后，进入 SQL Editor：

1. 点击左侧菜单的 "SQL Editor"
2. 点击 "New query"
3. 复制以下 SQL 代码并粘贴：

```sql
-- 创建 messages 表
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  content TEXT NOT NULL,
  color VARCHAR(20) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 启用 RLS (行级安全)
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- 创建安全策略：任何人都可以查看消息
CREATE POLICY "任何人都可以查看消息"
  ON messages
  FOR SELECT
  TO public
  USING (true);

-- 创建安全策略：任何人都可以添加消息
CREATE POLICY "任何人都可以添加消息"
  ON messages
  FOR INSERT
  TO public
  WITH CHECK (true);

-- 创建安全策略：任何人都可以删除消息（我们通过前端密码控制）
CREATE POLICY "任何人都可以删除消息"
  ON messages
  FOR DELETE
  TO public
  USING (true);
```

4. 点击 "Run" 执行
5. 你应该会看到 "Success. No rows returned" 的提示

---

## 第四步：获取 API 密钥

1. 点击左侧菜单的 "Project Settings"（齿轮图标）
2. 选择 "API"
3. 复制以下两个信息：
   - **Project URL** （例如：`https://xxxxx.supabase.co`）
   - **anon public key** （很长的一串字符）

---

## 第五步：配置项目

1. 在项目根目录下，创建一个新文件，命名为 `.env`
2. 打开 `.env.example` 文件，复制其内容
3. 粘贴到 `.env` 文件中
4. 填入你的 Supabase 信息：

```env
VITE_SUPABASE_URL=你的-Project-URL
VITE_SUPABASE_ANON_KEY=你的-anon-public-key
```

例如：
```env
VITE_SUPABASE_URL=https://abcdefghijklmnopqrst.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 第六步：安装依赖

在项目文件夹中打开命令行，运行：

```bash
npm install @supabase/supabase-js
```

如果网络有问题，可以尝试使用国内镜像：

```bash
npm install @supabase/supabase-js --registry=https://registry.npmmirror.com
```

---

## 第七步：测试

1. 运行 `npm run dev` 启动项目
2. 打开浏览器访问页面
3. 发送一条测试留言
4. 在另一个浏览器或无痕窗口中打开同一地址，看看是否能看到留言！

---

## （可选）开启实时功能

如果你希望新留言能够立即显示在所有用户屏幕上：

1. 在 Supabase 仪表板中，点击左侧菜单的 "Database"
2. 点击 "Replication"
3. 点击 "Supabase" 下的 "0 tables"
4. 勾选 `messages` 表
5. 点击 "Save"

完成！现在新留言会实时出现在每个人的屏幕上。

---

## 常见问题

**Q: 我忘记数据库密码了怎么办？**
A: 在 Project Settings → Database 中可以重置密码。

**Q: 如何部署到 Vercel 或 Netlify？**
A: 部署时记得在平台设置中添加环境变量（VITE_SUPABASE_URL 和 VITE_SUPABASE_ANON_KEY）。

**Q: 本地存储和云端存储会冲突吗？**
A: 不会！代码已经做了处理，会优先使用云端，失败时才用本地。

---

## 下一步：部署到外网

设置好 Supabase 后，按照 [DEPLOY.md](DEPLOY.md) 中的步骤部署到 Vercel 或 Netlify，所有人就都能访问了！
