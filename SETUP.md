# ✅ HOW TO FIX & RUN — Step by Step

## The Problem
Your files are in the wrong folder. Next.js needs the `app` folder
at the ROOT of the project, not inside `src`.

---

## 🔧 OPTION A — Delete everything and start fresh (RECOMMENDED)

### Step 1: Delete your current Edenrobe folder completely
Open File Explorer → go to `D:\Edenrobe\` → delete the `Edenrobe` folder

### Step 2: Create a fresh folder
```
D:\Edenrobe\myshop\
```

### Step 3: Copy the downloaded project files into it
After downloading from Claude, unzip and copy ALL files into:
```
D:\Edenrobe\myshop\
```

Your structure should look like:
```
D:\Edenrobe\myshop\
├── app\                 ← this folder must exist at root
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── admin\
│   ├── api\
│   ├── cart\
│   ├── checkout\
│   ├── collection\
│   ├── contact\
│   ├── login\
│   ├── orders\
│   ├── product\
│   └── profile\
├── components\
├── lib\
├── middleware.ts
├── next.config.js
├── package.json         ← must be at root
├── tailwind.config.js
├── tsconfig.json
└── .env.local
```

### Step 4: Open PowerShell in that folder and run:
```powershell
cd D:\Edenrobe\myshop
npm install
npm run dev
```

### Step 5: Open browser at http://localhost:3000 ✅

---

## 🔧 OPTION B — Fix your existing folder

Open PowerShell as Administrator and run:

```powershell
# Go to your project
cd D:\Edenrobe\Edenrobe

# Rename src to app
Rename-Item -Path "src" -NewName "app"

# Delete old build cache
if (Test-Path .next) { Remove-Item -Recurse -Force .next }
if (Test-Path node_modules) { Remove-Item -Recurse -Force node_modules }

# Reinstall
npm install

# Run
npm run dev
```

---

## ⚙️ .env.local Setup

Edit the `.env.local` file and add your MongoDB connection string:

```
MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/edenrobe
JWT_SECRET=any_random_string_here_like_abc123xyz
ADMIN_EMAIL=admin@edenrobe.com
ADMIN_PASSWORD=admin123
```

Get free MongoDB at: https://www.mongodb.com/atlas/database

The site works WITHOUT MongoDB too — it shows demo products automatically.

---

## 🔐 Admin Panel

URL: http://localhost:3000/admin
Email: admin@edenrobe.com
Password: admin123

---

## ❓ Common Errors

| Error | Fix |
|-------|-----|
| `Couldn't find app directory` | Make sure `app` folder is at root, not inside `src` |
| `Module not found` | Run `npm install` again |
| `MongoDB connection error` | Site still works — just add MONGODB_URI to .env.local |
| Port 3000 in use | Run `npm run dev -- -p 3001` |
