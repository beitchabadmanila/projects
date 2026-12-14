# הפרויקטים שלי — hub page

דף מרכז אחד שמציג את כל האתרים והפרויקטים, עם קישור חי לכל אחד ומצב נוכחי.

## קבצים
- `index.html` — הדף עצמו. מכיל עותק מוטבע של הנתונים כדי שייפתח גם בלי שרת.
- `projects.json` — **המקור היחיד לעדכון**. הדף טוען אותו בזמן עלייה (fetch) ומעדיף אותו על העותק המוטבע.
- `template.html` — התבנית. אחרי שינוי בתבנית מריצים build (למטה).

## עדכון תוכן
1. עורכים `projects.json`: מוסיפים/משנים פרויקט, `status` = `live` | `building` | `waiting`, ומעדכנים `updated` (YYYY-MM-DD או YYYY-MM).
   `taglineShort` (אופציונלי) — שורת הסבר קצרה שמוצגת באריחים במובייל. אם אין, מוצגת ה-`tagline` המלאה (חתוכה לשתי שורות).
2. דוחפים ל-main. אין צורך לגעת ב-HTML.

## שינוי עיצוב
```
node -e 'const fs=require("fs");const d=JSON.parse(fs.readFileSync("projects.json","utf8"));let t=fs.readFileSync("template.html","utf8");t=t.replace("/*__DATA__*/",JSON.stringify(d).replace(/<\//g,"<\\/"));fs.writeFileSync("index.html",t)'
```

## אחסון
GitHub Pages, חשבון beitchabadmanila, ריפו `projects` → https://beitchabadmanila.github.io/projects/
