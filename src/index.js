const MODEL = "@cf/zai-org/glm-4.7-flash";
const recentRequests = new Map();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 4;
const KORACH_ITEMS = [
  { word: "קורח", question: "מי מבני לוי הוביל את המחלוקת נגד משה ואהרן?" },
  { word: "משה", question: "מי הנהיג את בני ישראל וניסה לדבר עם קורח ועדתו?" },
  { word: "אהרן", question: "למי פרח המטה, ומי עצר את המגפה?" },
  { word: "דתן", question: "מי היה אחד משני האחים משבט ראובן שהתנגדו למשה?" },
  { word: "אבירם", question: "מי היה אחיו של דתן והשתתף במחלוקת?" },
  { word: "און בן פלת", question: "מי נזכר בתחילת הפרשה, אך ניצל ולא נענש עם המורדים?" },
  { word: "לויים", question: "איך נקראו בני שבט לוי שעבדו במשכן?" },
  { word: "שבט לוי", question: "מאיזה שבט היו קורח, משה ואהרן?" },
  { word: "שבט ראובן", question: "מאיזה שבט היו דתן ואבירם?" },
  { word: "נשיאים", question: "איך נקראו 250 האנשים החשובים שהצטרפו למחלוקת?" },
  { word: "עדת ישראל", question: "איך נקראו בני ישראל שהתאספו סביב אוהל מועד?" },
  { word: "אוהל מועד", question: "איך נקרא האוהל שבו עבדו את ה׳ במדבר?" },
  { word: "פתח אוהל מועד", question: "לאן התבקשו קורח ועדתו להגיע עם המחתות?" },
  { word: "מחתה", question: "באיזה כלי שמו גחלים וקטורת בעבודת המשכן?" },
  { word: "מחתות", question: "מה הביאו 250 האנשים כדי להקטיר קטורת?" },
  { word: "קטורת", question: "מה שמו האנשים על הגחלים שבמחתות?" },
  { word: "אש", question: "מה יצא מאת ה׳ ושרף את 250 מקריבי הקטורת?" },
  { word: "מאתיים וחמישים איש", question: "כמה אנשים הביאו מחתות והקטירו קטורת?" },
  { word: "מטה", question: "איזה חפץ ארוך החזיק כל נשיא, ואחד מהם פרח?" },
  { word: "מטה אהרן", question: "של מי היה המטה שהוציא פרחים ושקדים?" },
  { word: "שנים עשר מטות", question: "כמה מטות הניחו במשכן, אחד לכל שבט?" },
  { word: "מטה פורח", question: "איזה מטה הצמיח ניצנים, פרחים ושקדים?" },
  { word: "שקד", question: "איזה פרי קטן הופיע על המטה של אהרן?" },
  { word: "פרח", question: "מה צמח על המטה של אהרן יחד עם ניצנים ושקדים?" },
  { word: "ניצן", question: "איך נקרא הפרח הקטן לפני שהוא נפתח?" },
  { word: "אדמה", question: "מה נבקעה מתחת לאוהלים של דתן ואבירם?" },
  { word: "האדמה נפתחה", question: "מה קרה לאדמה שבלעה את האנשים ואת רכושם?" },
  { word: "מגפה", question: "איזה אסון התפשט בעם, ואהרן יצא לעצור אותו?" },
  { word: "אהרן עוצר את המגפה", question: "מי עמד בין החיים למתים עם הקטורת כדי לעצור את המגפה?" },
  { word: "משכן", question: "איך נקרא המקום הנייד לעבודת ה׳ במדבר?" },
  { word: "מעשר", question: "איזה חלק אחד מתוך עשרה קיבלו הלויים מן העם?" },
  { word: "תרומה", question: "איך נקראה מתנה שהעם הפריש לעבודת המשכן?" },
  { word: "מתנות כהונה", question: "איך נקראו החלקים שהעם נתן לכהנים עבור עבודתם?" },
  { word: "בכורות", question: "איך נקראו הבנים הבכורים, שהוקדשו לעבודת ה׳?" },
  { word: "עבודת הלויים", question: "איזו עבודה עשו הלויים במשכן כדי לעזור לכהנים?" },
  { word: "מעשר מן המעשר", question: "איזה חלק קטן נתנו הלויים לכהנים מתוך המעשר שקיבלו?" },
  { word: "שומרי המשכן", question: "מי שמרו על המשכן ועזרו בעבודתו?" },
  { word: "בני ישראל", question: "איך נקרא העם שיצא ממצרים והלך במדבר?" },
];
const KORACH_WORDS = KORACH_ITEMS.map((item) => item.word);

function isKorachTopic(topic) {
  const normalized = topic.toLocaleLowerCase("he").replace(/[\\s׳״'"-]/g, "");
  return normalized === "קורח" || normalized === "קרח" ||
    normalized === "פרשתקורח" || normalized === "פרשתקרח";
}

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function isRateLimited(ip) {
  const now = Date.now();
  const bucket = recentRequests.get(ip) || { start: now, count: 0 };
  if (now - bucket.start >= WINDOW_MS) {
    bucket.start = now;
    bucket.count = 0;
  }
  bucket.count += 1;
  recentRequests.set(ip, bucket);
  if (recentRequests.size > 1000) {
    for (const [key, value] of recentRequests) {
      if (now - value.start >= WINDOW_MS) recentRequests.delete(key);
    }
  }
  return bucket.count > MAX_REQUESTS_PER_WINDOW;
}

function parseModelResponse(result) {
  let payload = result?.response ?? result;
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    if (Array.isArray(payload.items) || Array.isArray(payload.words)) return payload;
    const message = payload.choices?.[0]?.message?.content;
    if (typeof message === "string") payload = message;
    else if (Array.isArray(message)) {
      payload = message.map((part) => part?.text || "").join("\n");
    }
  }
  if (typeof payload !== "string") throw new Error("AI response has an unexpected shape");

  const clean = payload.trim().replace(/^\x60\x60\x60(?:json)?\s*/i, "").replace(/\s*\x60\x60\x60$/, "");
  try {
    return JSON.parse(clean);
  } catch {
    const start = clean.indexOf("{");
    const end = clean.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(clean.slice(start, end + 1));
    throw new Error("AI response was not valid JSON");
  }
}

function friendlyAiError(error) {
  const detail = [error?.message, error?.code, error?.status].filter(Boolean).join(" ").toLowerCase();
  if (/429|rate.?limit|quota|neuron|capacity|3040|busy/.test(detail)) {
    return "שירות הבינה עמוס או שמכסת השימוש להיום נוצלה. נסו שוב מאוחר יותר.";
  }
  if (/403|billing|payment|subscription|plan/.test(detail)) {
    return "צריך לבדוק את הגדרות החשבון או החיוב של Workers AI ב־Cloudflare.";
  }
  if (/404|model.*not found|invalid model/.test(detail)) {
    return "מודל הבינה אינו זמין כרגע ב־Cloudflare. יש לבדוק את הגדרת המודל.";
  }
  return "הבינה המלאכותית לא הצליחה ליצור רשימת מילים ושאלות תקינה. נסו שוב בעוד רגע.";
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/generate") {
      return json({ error: "הכתובת לא נמצאה." }, 404);
    }
    if (request.method !== "POST") {
      return json({ error: "צריך לשלוח בקשת יצירה." }, 405);
    }

    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) {
      return json({ error: "הבקשה לא אושרה." }, 403);
    }

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (isRateLimited(ip)) {
      return json({ error: "נוצרו הרבה לוחות בזמן קצר. נסו שוב בעוד דקה." }, 429);
    }

    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > 2048) return json({ error: "הבקשה ארוכה מדי." }, 413);

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "לא הצלחנו לקרוא את הבקשה. נסו שוב." }, 400);
    }

    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    const players = Number(body.players);
    if (topic.length < 2 || topic.length > 100) {
      return json({ error: "כתבו נושא באורך 2 עד 100 תווים." }, 400);
    }
    if (!Number.isInteger(players) || players < 1 || players > 50) {
      return json({ error: "אפשר לבחור בין שחקן אחד ל־50 שחקנים." }, 400);
    }
    if (isKorachTopic(topic)) {
      return json({ topic, words: KORACH_WORDS, questions: KORACH_ITEMS, players });
    }
    if (!env.AI) {
      return json({ error: "חיבור הבינה המלאכותית עדיין לא הופעל ב־Cloudflare." }, 503);
    }

    try {
      const result = await env.AI.run(MODEL, {
        messages: [
          {
            role: "system",
            content: "אתה מכין משחק בינגו בעברית לילדים בני 8 ו-10. התאם כל פריט לנושא המסוים; בסיפור או בפרשה השתמש רק בפרטים ששייכים אליהם. צור בדיוק 32 זוגות שונים. בכל זוג: word הוא מילה או צירוף קצר ללוח, ו-question היא שאלת רמז פשוטה שהתשובה המדויקת שלה היא אותו word. כתוב שאלות בעברית, קצרות וברורות. אל תמציא עובדות; אם אינך בטוח, בחר מושגים כלליים אך ישירים לנושא. החזר JSON בלבד במבנה {\"items\":[{\"word\":\"מילה\",\"question\":\"מהו הרמז?\">}]}. ללא הסברים.",
          },
          {
            role: "user",
            content: `צור פריטי בינגו ושאלות רמז בנושא: ${topic}`,
          },
        ],
        response_format: { type: "json_object" },
        chat_template_kwargs: { enable_thinking: false },
        max_completion_tokens: 2000,
        temperature: 0.2,
      });

      const parsed = parseModelResponse(result);
      const rawItems = Array.isArray(parsed.items) ? parsed.items : Array.isArray(parsed.questions) ? parsed.questions : [];
      const seen = new Set();
      const items = [];
      for (const item of rawItems) {
        const wordValue = typeof item === "string" ? item : item?.word ?? item?.term ?? item?.answer;
        const questionValue = typeof item === "object" && item !== null ? item.question ?? item.clue : null;
        if (typeof wordValue !== "string" || typeof questionValue !== "string") continue;
        const word = wordValue.trim().replace(/\s+/g, " ");
        const question = questionValue.trim().replace(/\s+/g, " ");
        const key = word.toLocaleLowerCase("he");
        if (word.length < 2 || word.length > 48 || question.length < 8 || question.length > 180 || seen.has(key)) continue;
        seen.add(key);
        items.push({ word, question });
      }
      if (items.length < 20) throw new Error("AI returned fewer than 20 usable word-question pairs");
      const questions = items.slice(0, 40);
      return json({ topic, words: questions.map((item) => item.word), questions, players });
    } catch (error) {
      console.error("Bingo AI generation failed:", {
        message: error?.message || "unknown",
        code: error?.code || null,
        status: error?.status || null,
      });
      return json({ error: friendlyAiError(error) }, 502);
    }
  },
};
