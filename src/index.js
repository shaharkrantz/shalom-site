const MODEL = "@cf/zai-org/glm-4.7-flash";
const recentRequests = new Map();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 4;
const KORACH_ITEMS = [
  { word: "קורח", question: "על מי חלק קורח, ומה דרש לעצמו ולחבריו?", answer: "קורח קרא תיגר על הנהגת משה ועל תפקיד הכהונה של אהרן. הוא טען שכל בני ישראל קדושים, ולכן גם הם ראויים להתקרב לעבודת המשכן." },
  { word: "משה", question: "מי ביקש מהעם להתכנס ולראות את מי ה׳ יבחר לעבודת המשכן?", answer: "משה הנהיג את בני ישראל. הוא הציע מבחן עם מחתות וקטורת כדי להראות שה׳ יבחר את מי שישרת בקודש." },
  { word: "אהרן", question: "מי יצא עם קטורת כדי לעמוד בין החיים למתים בזמן המגפה?", answer: "אהרן הכהן לקח מחתה וקטורת, רץ אל העם ועמד בין החיים למתים. כך נעצרה המגפה." },
  { word: "דתן", question: "מי סירב לבוא כשמשה קרא לו, ואמר: ״לא נעלה״?", answer: "דתן, יחד עם אחיו אבירם, סירב לבוא אל משה. השניים טענו שמשה הוציא את העם מארץ טובה אל המדבר." },
  { word: "אבירם", question: "מי היה אחיו של דתן והתלונן על הנהגת משה?", answer: "אבירם היה אחיו של דתן. שניהם דיברו נגד משה וסירבו להגיע אליו כשקרא להם." },
  { word: "און בן פלת", question: "איזה איש ממשפחת ראובן מוזכר לצד דתן ואבירם בתחילת הסיפור?", answer: "און בן פלת מופיע בפסוק הראשון לצד קורח, דתן ואבירם. התורה מזכירה אותו בתחילת המחלוקת, אך אינה מספרת שם מה עשה בהמשך." },
  { word: "לויים", question: "מי סייעו בעבודת המשכן ונשאו באחריות לשמור עליו?", answer: "הלויים היו בני שבט לוי שעזרו בעבודת המשכן ושמרו עליו. הכהנים היו משפחת אהרן, והם מילאו את תפקידי הכהונה." },
  { word: "שבט לוי", question: "מאיזה שבט היו קורח, משה ואהרן?", answer: "שלושתם היו משבט לוי. אהרן ובניו שימשו ככהנים, ושאר הלויים סייעו בעבודת המשכן." },
  { word: "שבט ראובן", question: "לאיזה שבט השתייכו דתן ואבירם, שהצטרפו למחלוקת?", answer: "דתן ואבירם היו בני משפחת ראובן. גם און בן פלת נזכר בתחילת הפרשה לצד בני ראובן." },
  { word: "נשיאים", question: "איך נקראו ראשי השבטים שהביאו כל אחד מטה למבחן?", answer: "הנשיאים היו מנהיגים של השבטים. כל נשיא הביא מטה עם שמו, כדי שהעם יראה איזה מטה יפרח." },
  { word: "עדת ישראל", question: "איך מכנה התורה את בני ישראל שהתאספו מול אוהל מועד?", answer: "״עדת ישראל״ הוא שם לקהל בני ישראל שהתאסף במקום. משה ביקש מהם להתרחק מאוהלי קורח, דתן ואבירם." },
  { word: "אוהל מועד", question: "לאיזה אוהל נקראו בני ישראל להתאסף כדי לברר את המחלוקת?", answer: "אוהל מועד היה המקום שבו נערכה עבודת המשכן ונפגשו עם ה׳. משה קרא לקורח ולעדה להתייצב שם." },
  { word: "פתח אוהל מועד", question: "באיזה מקום התייצבו קורח ועדתו עם מחתות הקטורת?", answer: "הם התייצבו בפתח אוהל מועד, וכל אחד החזיק מחתה עם קטורת. שם התכנסה גם העדה." },
  { word: "מחתה", question: "באיזה כלי נשאו גחלים וקטורת לעבודת המשכן?", answer: "מחתה היא כלי קטן לנשיאת גחלים, שעליהן שמו קטורת. קורח ועדתו הביאו מחתות למבחן." },
  { word: "מחתות", question: "מה נשאו 250 האנשים כשניגשו להקטיר קטורת?", answer: "כל אחד מ־250 האנשים החזיק מחתה. לאחר מכן המחתות שימשו ליצירת ציפוי למזבח, לזיכרון המעשה." },
  { word: "קטורת", question: "מה שמו על הגחלים שבמחתות כדי להקטיר לפני ה׳?", answer: "קטורת היא תערובת ריחנית שהקטירו בעבודת המשכן. בפרשה, קורח ועדתו שמו קטורת במחתות." },
  { word: "אש", question: "מה יצא מאת ה׳ ואכל את 250 האנשים שהקטירו קטורת?", answer: "אש יצאה מאת ה׳ ואכלה את 250 האנשים שהקריבו קטורת. המחתות נשארו ונעשו זיכרון לאירוע." },
  { word: "מאתיים וחמישים איש", question: "כמה אנשים באו עם קורח והביאו מחתות להקטיר קטורת?", answer: "250 אנשים חשובים הצטרפו לקורח, וכל אחד הביא מחתה. הם נקראו נשיאי עדה ואנשי שם." },
  { word: "מטה", question: "איזה חפץ הביא כל נשיא כדי להראות לאיזה שבט הוא שייך?", answer: "כל נשיא הביא מטה, מעין מקל, ועליו נכתב שמו. המטות הונחו באוהל העדות כדי לבדוק איזה מהם יפרח." },
  { word: "מטה אהרן", question: "של מי היה המטה שהוציא פרחים ושקדים?", answer: "זה היה המטה של אהרן, נציג שבט לוי. הפריחה הראתה שה׳ בחר באהרן לעבודת הכהונה." },
  { word: "שנים עשר מטות", question: "כמה מטות הונחו באוהל העדות, אחד לכל נשיא?", answer: "הונחו 12 מטות, כמספר נשיאי השבטים. המטה של אהרן נכלל במניין והיה מטה שבט לוי." },
  { word: "מטה פורח", question: "איזה סימן הופיע על מטה אהרן במשך הלילה?", answer: "המטה היבש של אהרן הצמיח ניצנים ופרחים ואף הבשיל שקדים. זה היה סימן מיוחד לבחירתו." },
  { word: "שקד", question: "איזה פרי הבשיל על המטה של אהרן?", answer: "שקדים הבשילו על המטה של אהרן, אף שהיה זה מקל יבש. הפריחה והשקדים היו חלק מהסימן שנראה למחרת." },
  { word: "פרח", question: "מה הוציא המטה של אהרן לצד הניצנים והשקדים?", answer: "המטה הוציא פרחים. התורה מתארת שהוא פרח, הוציא ציץ, ולבסוף הבשילו עליו שקדים." },
  { word: "ציץ", question: "איזו מילה בפרשה מתארת את הפריחה שיצאה על מטה אהרן?", answer: "״ציץ״ הוא הפרח או הפריחה שיצאו על המטה. התורה מתארת גם ניצנים ושקדים על אותו מטה." },
  { word: "אדמה", question: "מה נבקעה ופתחה את פיה ליד אוהלי דתן ואבירם?", answer: "האדמה נבקעה ופתחה את פיה. כך מתואר העונש של דתן ואבירם ובני ביתם." },
  { word: "האדמה נפתחה", question: "איך נענשו דתן ואבירם ובני ביתם לפי הסיפור?", answer: "האדמה נפתחה מתחתיהם ובלעה אותם, את בני ביתם ואת רכושם. אחר כך נסגרה האדמה." },
  { word: "מגפה", question: "איזה אסון התפשט במחנה אחרי שהעם התלונן, ואהרן יצא לעצור?", answer: "מגפה התפשטה בקרב העם. משה אמר לאהרן לקחת קטורת, ואהרן רץ לעצור אותה." },
  { word: "אהרן עוצר את המגפה", question: "מה עשה אהרן עם המחתה כדי שהמגפה תיפסק?", answer: "אהרן לקח קטורת, רץ אל תוך הקהל ועמד בין המתים לחיים. אז נעצרה המגפה." },
  { word: "משכן", question: "איך נקרא המקום הנייד שבו עבדו את ה׳ בזמן שהעם היה במדבר?", answer: "המשכן היה מקום קדוש שנבנה ונישא במסעות במדבר. הלויים שמרו עליו וסייעו בעבודתו, והכהנים עבדו בו." },
  { word: "מעשר", question: "איזה חלק מהיבול קיבלו הלויים מבני ישראל עבור עבודתם?", answer: "העם נתן ללויים מעשר, כלומר חלק אחד מכל עשרה, כתמורה לעבודתם באוהל מועד." },
  { word: "תרומה", question: "איך נקרא חלק קדוש שהעם הפריש ונתן לעבודת הכהנים?", answer: "תרומה היא חלק שהופרש מן המתנות והיבול וניתן לעבודת ה׳ ולכהנים. בפרשה מתוארות המתנות שניתנו לאהרן ולבניו." },
  { word: "מתנות כהונה", question: "מה נתן ה׳ לאהרן ולבניו בתמורה לעבודתם במשכן?", answer: "הכהנים קיבלו חלק מן התרומות והמתנות הקדושות של בני ישראל. אלה נקראו מתנות כהונה וסייעו בפרנסתם." },
  { word: "בכורות", question: "איך נקראו הילדים או בעלי החיים שנולדו ראשונים לאמם?", answer: "בכור הוא הילד או בעל החיים הראשון שנולד לאמו. בפרשה יש דינים מיוחדים לבכורות: חלקם נפדים וחלקם ניתנים לכהנים." },
  { word: "עבודת הלויים", question: "איך סייעו הלויים לכהנים בשמירה ובעבודת אוהל מועד?", answer: "הלויים עבדו ושמרו סביב אוהל מועד ועזרו לכהנים. הם לא ביצעו את כל תפקידי הכהונה, שנועדו לאהרן ולבניו." },
  { word: "מעשר מן המעשר", question: "איזה חלק מהמעשר שקיבלו הלויים הם נתנו לכהנים?", answer: "הלויים הפרישו עשירית מן המעשר שקיבלו מבני ישראל ונתנו אותה לאהרן הכהן. לכך קוראים מעשר מן המעשר." },
  { word: "שומרי המשכן", question: "על מי הוטל לשמור על אוהל מועד ולמנוע ממי שאינו מורשה להתקרב?", answer: "הלויים והכהנים נשאו באחריות לשמור על המשכן, כל אחד בתפקידו. השמירה נועדה להגן על עבודת הקודש." },
  { word: "בני ישראל", question: "מי נתנו מעשרות ומתנות שסייעו ללויים ולכהנים בעבודתם?", answer: "בני ישראל נתנו מעשרות ללויים ומתנות קדושות לכהנים, כפי שמוסבר בפרשה. הנתינה תמכה בעבודת המשכן." },
];
const KORACH_WORDS = KORACH_ITEMS.map((item) => item.word);

function isKorachTopic(topic) {
  const normalized = topic.toLocaleLowerCase("he").replace(/[\s׳״'"-]/g, "");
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
            content: "אתה מכין משחק בינגו בעברית לילדים בני 8 ו-10. התאם כל פריט לנושא המסוים; בסיפור או בפרשה השתמש רק בפרטים ששייכים אליהם. צור בדיוק 24 זוגות שונים. לכל זוג צור word כמושג קצר ללוח, question כשאלת רמז ברורה שהתשובה לה היא המושג, ו-answer כהסבר ברור לילדים במשפט קצר אחד שמוסיף עובדה מדויקת. אל תכתוב תשובה שהיא רק חזרה על המילה. שמור על תשובות באורך 25 עד 180 תווים. כתוב בעברית פשוטה, אל תמציא עובדות. החזר JSON בלבד עם מערך items, ובכל איבר השדות word, question ו-answer.",
          },
          {
            role: "user",
            content: `צור פריטי בינגו ושאלות רמז בנושא: ${topic}`,
          },
        ],
        response_format: { type: "json_object" },
        chat_template_kwargs: { enable_thinking: false },
        max_completion_tokens: 4000,
        temperature: 0.2,
      });

      const parsed = parseModelResponse(result);
      const rawItems = Array.isArray(parsed.items) ? parsed.items : Array.isArray(parsed.questions) ? parsed.questions : [];
      const seen = new Set();
      const items = [];
      for (const item of rawItems) {
        const wordValue = typeof item === "string" ? item : item?.word ?? item?.term ?? item?.answer;
        const questionValue = typeof item === "object" && item !== null ? item.question ?? item.clue : null;
        const answerValue = typeof item === "object" && item !== null ? item.answer ?? item.explanation : null;
        if (typeof wordValue !== "string" || typeof questionValue !== "string" || typeof answerValue !== "string") continue;
        const word = wordValue.trim().replace(/\s+/g, " ");
        const question = questionValue.trim().replace(/\s+/g, " ");
        const answer = answerValue.trim().replace(/\s+/g, " ");
        const key = word.toLocaleLowerCase("he");
        if (word.length < 2 || word.length > 48 || question.length < 8 || question.length > 180 || answer.length < 18 || answer.length > 300 || seen.has(key)) continue;
        seen.add(key);
        items.push({ word, question, answer });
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
