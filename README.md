# 小红花（第 5 步：花园 + PWA + 上线）

## 本地运行
```
npm install
npm run dev
```
`.env.local` 需要 NEXT_PUBLIC_SUPABASE_URL 和 NEXT_PUBLIC_SUPABASE_ANON_KEY（填 publishable key 即可）。
数据库迁移 001、002、003 在 Supabase SQL Editor 里按顺序运行（已运行过的不用重跑）。

## 部署到 Vercel
1. 把项目推到 GitHub（`.env.local` 已在 .gitignore 里，不会被上传）
2. vercel.com → Add New → Project → 导入这个仓库
3. Environment Variables 里添加上面两个变量，值和 `.env.local` 一样
4. Deploy，完成后会得到一个 https 链接
5. Supabase → Authentication → URL Configuration → Site URL 改成这个链接

## 添加到手机主屏幕
- iPhone：Safari 打开链接 → 分享 → 添加到主屏幕
- Android：Chrome 打开链接 → 右上角菜单 → 添加到主屏幕 / 安装应用
