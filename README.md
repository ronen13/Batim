# בתים ללוחמים – צ'אטבוט ופאנל ניהול

## הרצה מקומית

```bash
npm install
ANTHROPIC_API_KEY=your_key_here node server.js
```

פתח http://localhost:3000

---

## פריסה ל-Render

### שלב 1 – העלה ל-GitHub
```bash
git init
git add .
git commit -m "init"
git remote add origin https://github.com/YOUR_USERNAME/batim-llochemim.git
git push -u origin main
```

### שלב 2 – צור שירות ב-Render
1. כנס ל-https://render.com והתחבר
2. לחץ **New → Web Service**
3. חבר את ה-GitHub repository שלך
4. הגדרות:
   - **Name:** batim-llochemim
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Instance Type:** Free

### שלב 3 – הוסף Environment Variables
ב-Render → Environment:

| Key | Value |
|-----|-------|
| `ANTHROPIC_API_KEY` | המפתח שלך מ-console.anthropic.com |
| `ADMIN_PASSWORD` | admin123 (או סיסמה חזקה יותר) |

### שלב 4 – Deploy
לחץ **Deploy** וחכה ~2 דקות.

---

## שימוש

| URL | תיאור |
|-----|-------|
| `/` | צ'אט למשתמשים |
| `/?admin` | לחיצה על "מנהל" בהדר |

**סיסמת מנהל:** `admin123`

---

## מבנה הפרויקט

```
batim-llochemim/
├── server.js          # Express server + API routes
├── package.json
├── render.yaml        # Render deployment config
├── public/
│   └── index.html     # האפליקציה המלאה (chat + admin)
└── data/
    └── cms.json       # נוצר אוטומטית בהרצה ראשונה
```

## API

| Method | Route | תיאור |
|--------|-------|-------|
| GET | `/api/data` | קבלת תוכן הבוט |
| POST | `/api/login` | אימות סיסמת מנהל |
| POST | `/api/save` | שמירת תוכן (דורש סיסמה) |
| POST | `/api/chat` | פרוקסי ל-Anthropic API |
