# 🌐 心情树洞 - 部署指南

## 🚀 方案一：部署到 Vercel（推荐，最简单）

### 步骤：

1. **注册 GitHub 账号**（如果还没有）
   - 访问 https://github.com 注册

2. **创建新仓库**
   - 点击 GitHub 右上角的 "+" → "New repository"
   - 仓库名称可以叫 `mood-tree`
   - 选择 Public 或 Private 都可以
   - 点击 "Create repository"

3. **上传代码**
   - 在项目文件夹中打开命令行（PowerShell 或 CMD）
   - 依次执行以下命令：
   ```bash
   git init
   git add .
   git commit -m "first commit"
   git branch -M main
   git remote add origin https://github.com/你的用户名/mood-tree.git
   git push -u origin main
   ```

4. **注册 Vercel 账号**
   - 访问 https://vercel.com 注册（用 GitHub 账号一键登录）

5. **导入项目并部署**
   - 登录 Vercel 后点击 "Add New Project"
   - 选择刚才的 GitHub 仓库
   - 点击 "Deploy"
   - 等待 1-2 分钟，部署完成！

6. **获得外网地址**
   - 部署成功后会给您一个类似 `https://mood-tree-xxx.vercel.app` 的链接
   - 这个链接全世界都能访问！

---

## 🎯 方案二：部署到 Netlify（同样简单）

### 步骤：

1. **注册 Netlify 账号**
   - 访问 https://netlify.com 注册（也可以用 GitHub 登录）

2. **直接部署**
   - 登录后点击 "Add new site" → "Deploy manually"
   - 先在本地运行 `npm run build` 生成 `dist` 文件夹
   - 把 `dist` 文件夹直接拖拽上传即可！

---

## ⚠️ 重要提示：关于数据存储

由于我们现在使用的是 `localStorage`（浏览器本地存储），这意味着：
- **每个用户的留言只存在自己的浏览器里**
- 不同用户之间看不到彼此的留言！

如果需要真正的"共享树洞"，需要添加后端数据库。如果您需要这个功能，请告诉我！😊

---

## 💡 其他方案

如果不想用上述平台，也可以：
- 购买云服务器（阿里云、腾讯云等，学生有优惠）
- 使用内网穿透工具（花生壳、ngrok等，但不稳定）

推荐先试试 Vercel，完全免费又稳定！
