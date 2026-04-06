const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'cms.json');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY || '';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const DEFAULT_DATA = {
  intro: "שלום! אני הנציג הדיגיטלי של מיזם בתים ללוחמים.\nשאל/י אותי כל שאלה על המיזם – אשמח לעזור!",
  suggestions: [
    "מה זה בתים ללוחמים?",
    "כמה עולה להצטרף?",
    "האם מובטח לי בית?",
    "איך מצטרפים?"
  ],
  qa: [
    { q: "מה זה בתים ללוחמים?", a: "בתים ללוחמים הוא מיזם שמטרתו לעזור ללוחמי מילואים ומשפחותיהם להגיע לבית משלהם ולבנות קהילות חזקות בישראל." },
    { q: "כמה עולה להצטרף?", a: "מנוי חודשי ~50 ₪ לקבלת מידע, או חבר מייסד 5,000 ₪ חד פעמי לגישה מוקדמת ומעורבות עמוקה." },
    { q: "האם המיזם מבטיח בית?", a: "לא. המיזם לא מבטיח בית אלא פועל ליצור הזדמנויות אמיתיות. ההחלטה הסופית תמיד בידי המשפחה." },
    { q: "איפה הפרויקטים הראשונים?", a: "הפיילוט מתמקד בעוטף עזה (כרם שלום, סופה, חולית) ובהמשך הנגב, הצפון ואזורים נוספים." },
    { q: "איך מצטרפים?", a: "משאירים פרטים בדף הנחיתה, נכנסים לקבוצת ווצאפ, משתתפים בוובינר ומגיעים ליום סיור בשטח." }
  ],
  objections: [
    { q: "זה נשמע כמו חברת נדל\"ן", a: "בתים ללוחמים אינה חברת נדל\"ן. המיזם מארגן קהילה ומחבר להזדמנויות – הרכישה נעשית מול הקיבוץ, היישוב או היזם ישירות." },
    { q: "אין לי מספיק הון עצמי", a: "זו בדיוק הסיבה שהמיזם קיים. עובדים על מענקי הון עצמי, משכנתאות מסובסדות וקרנות פילנתרופיות." },
    { q: "אני לא בטוח שאני רוצה לעבור לפריפריה", a: "המיזם מתחיל באזורים אסטרטגיים, אך המטרה היא ליצור הזדמנויות גם במקומות נוספים ככל שהקהילה תגדל." },
    { q: "איך אני יודע שזה לא יעלם?", a: "המיזם כולל אלפי אנשים, עובד עם הסוכנות היהודית ומועצות אזוריות – זה תהליך ארוך טווח ולא קמפיין חד פעמי." }
  ]
};

function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function saveData(data) {
  if (!fs.existsSync(path.dirname(DATA_FILE))) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

app.get('/api/data', (req, res) => {
  res.json(loadData());
});

app.post('/api/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    res.json({ ok: true });
  } else {
    res.status(401).json({ ok: false, error: 'סיסמה שגויה' });
  }
});

app.post('/api/save', (req, res) => {
  const { password, data } = req.body;
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ ok: false, error: 'לא מורשה' });
  }
  try {
    saveData(data);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false, error: 'שגיאה בשמירה' });
  }
});

app.post('/api/chat', async (req, res) => {
  const { messages, system } = req.body;
  if (!ANTHROPIC_KEY) {
    console.error('ERROR: ANTHROPIC_API_KEY is not set');
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY missing' });
  }
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system,
        messages
      })
    });
    const data = await response.json();
    if (data.error) {
      console.error('Anthropic API error:', JSON.stringify(data.error));
    }
    res.json(data);
  } catch (e) {
    console.error('Chat fetch error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
