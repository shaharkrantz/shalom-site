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

const CHUKAT_ITEMS = [
  { word: "פרה אדומה", question: "איזו פרה מיוחדת נדרשו בני ישראל להביא, בלי מום ושלא עבדו איתה?", answer: "הפרה האדומה הייתה צריכה להיות שלמה, בלי מום, ושעול לא הונח עליה. את אפרה השתמשו בהכנת מי הטהרה." },
  { word: "אלעזר הכהן", question: "איזה כהן הוציא את הפרה האדומה אל מחוץ למחנה ופיקח על הטקס?", answer: "אלעזר הכהן הוביל את טקס הפרה האדומה מחוץ למחנה. הוא לקח מדמה והזה לכיוון אוהל מועד." },
  { word: "עץ ארז", question: "איזה עץ השליכו אל האש שבה נשרפה הפרה האדומה?", answer: "עץ ארז הושלך לאש יחד עם האזוב ושני התולעת. שלושתם נזכרו כחלק מטקס הפרה האדומה." },
  { word: "אזוב", question: "איזה צמח שימש בטקס הפרה האדומה וגם בהזאת מי הטהרה?", answer: "אזוב הוא צמח ששימש להזאה. בפרשה הוא הוזכר גם בטקס הפרה האדומה וגם בהזאת המים על מי שנטמא." },
  { word: "שני תולעת", question: "איזה חומר אדום הושלך אל אש הפרה יחד עם עץ ארז ואזוב?", answer: "שני תולעת הוא חומר צבוע אדום. הכהן השליך אותו אל האש יחד עם עץ הארז והאזוב." },
  { word: "אפר הפרה", question: "מה אסף אדם טהור אחרי שנשרפה הפרה האדומה?", answer: "אדם טהור אסף את אפר הפרה והניח אותו במקום טהור מחוץ למחנה. השתמשו בו להכנת מי הטהרה." },
  { word: "מי הטהרה", question: "איך נקראו המים שהוכנו עם אפר הפרה כדי לסייע בטהרה?", answer: "מי הטהרה הוכנו עם מעט מאפר הפרה ומים חיים. בפרשה השתמשו בהם לפי כללים מיוחדים." },
  { word: "היום השלישי", question: "באיזה יום התחילו להזות מי טהרה על אדם שנטמא ממגע במת?", answer: "לפי דיני הפרשה, ההזאה נעשתה ביום השלישי וגם ביום השביעי. לאחר מכן האדם טבל והיטהר בערב." },
  { word: "היום השביעי", question: "באיזה יום הושלמה ההזאה על אדם שנטמא ממגע במת?", answer: "ההזאה השנייה נעשתה ביום השביעי. האדם כיבס את בגדיו, רחץ במים, ונטהר בערב." },
  { word: "טמא שבעה ימים", question: "כמה ימים נחשב טמא אדם שנגע במת לפי החוק שבפרשה?", answer: "לפי דיני הטהרה שבפרשה, אדם שנגע במת נחשב טמא שבעה ימים. מי הטהרה הוזו עליו ביום השלישי וביום השביעי." },
  { word: "מרים", question: "מי נפטרה במדבר צין ונקברה בקדש בתחילת הפרשה?", answer: "מרים נפטרה ונקברה בקדש. אחר כך לא היו מים לעדה, והעם התאסף מול משה ואהרן." },
  { word: "קדש", question: "באיזה מקום מתה מרים, ושם התלוננו בני ישראל כשלא היו מים?", answer: "קדש הייתה המקום שבו נקברה מרים. שם התאספו בני ישראל וביקשו מים במדבר צין." },
  { word: "הסלע", question: "אל איזה דבר ציווה ה׳ את משה לדבר כדי שיצאו ממנו מים?", answer: "ה׳ ציווה את משה לדבר אל הסלע לעיני העם. מים רבים יצאו ממנו והעם והצאן שתו." },
  { word: "מי מריבה", question: "איך נקרא המקום שבו רבו בני ישראל ובו יצאו מים מן הסלע?", answer: "המקום נקרא מי מריבה, כי בני ישראל רבו שם על המים. משה הכה בסלע פעמיים, וממנו יצאו מים." },
  { word: "מטה משה", question: "איזה חפץ לקח משה כשניגש אל הסלע במדבר צין?", answer: "משה לקח את המטה כפי שנצטווה. במקום לדבר אל הסלע, הוא הכה בו פעמיים והמים יצאו." },
  { word: "אדום", question: "איזו ממלכה סירבה לתת לבני ישראל לעבור דרך ארצה?", answer: "מלך אדום סירב לאפשר לבני ישראל לעבור בארצו. בני ישראל פנו ממנו והמשיכו בדרך אחרת." },
  { word: "דרך המלך", question: "איך נקרא הכביש שבו ביקשו בני ישראל לעבור בארץ אדום?", answer: "בני ישראל ביקשו ללכת בדרך המלך ולא לסטות לשדות ולכרמים. אדום לא הסכימה למעבר." },
  { word: "הור ההר", question: "באיזה הר מת אהרן, לעיני בני ישראל?", answer: "אהרן מת בראש הור ההר. משה ואלעזר ירדו מן ההר, וכל בית ישראל התאבל עליו שלושים יום." },
  { word: "אהרן", question: "מי מת בראש הור ההר, לאחר שהעבירו את בגדיו לבנו?", answer: "אהרן מת בראש הור ההר. משה העביר את בגדי הכהונה לאלעזר בנו, שירש את תפקידו." },
  { word: "אלעזר בן אהרן", question: "מי לבש את בגדי הכהונה של אביו אחרי מות אהרן?", answer: "אלעזר בן אהרן לבש את בגדי אביו בהור ההר. לאחר מות אהרן הוא המשיך לשמש ככהן." },
  { word: "נחשים שרפים", question: "איזה נחשים נשכו את העם לאחר שהתלונן בדרך במדבר?", answer: "נחשים שרפים נשכו את בני ישראל אחרי שהתלוננו. העם ביקש ממשה להתפלל, ומשה התפלל בעדם." },
  { word: "נחש הנחושת", question: "מה הכין משה על פי ציווי ה׳, ומי שהביט בו אחרי נשיכה נשאר בחיים?", answer: "משה הכין נחש נחושת והציב אותו על נס. מי שננשך והביט בו נשאר בחיים." },
  { word: "נס", question: "על מה הציב משה את נחש הנחושת כדי שהעם יוכל לראות אותו?", answer: "משה שם את נחש הנחושת על נס, כלומר מוט גבוה. כך יכלו הנשוכים להביט בו." },
  { word: "הבאר", question: "ליד איזה מקור מים שרו בני ישראל: ״עלי באר״?", answer: "בני ישראל שרו על הבאר שה׳ נתן להם מים. בשירתם הם תיארו את העם חופר וכורה אותה." },
  { word: "שירת הבאר", question: "איזו שירה פתחו בני ישראל במילים ״עלי באר, ענו לה״?", answer: "זו שירה על הבאר שסיפקה מים במדבר. בני ישראל שרו אותה אחרי שה׳ אמר למשה לאסוף את העם." },
  { word: "סיחון", question: "איזה מלך האמורי סירב לבקשת ישראל לעבור בארצו ויצא למלחמה?", answer: "סיחון מלך האמורי סירב למעבר ויצא להילחם בישראל. בני ישראל ניצחו וירשו את ארצו." },
  { word: "עוג", question: "מי היה מלך הבשן שיצא להילחם בישראל באדרעי?", answer: "עוג מלך הבשן יצא למלחמה עם עמו. ה׳ עודד את משה, וישראל ניצחו וירשו את ארצו." },
  { word: "ארץ האמורי", question: "איזו ארץ ירשו בני ישראל אחרי שניצחו את סיחון?", answer: "אחרי הניצחון על סיחון ירשו בני ישראל את ארץ האמורי. בה שכנה בין השאר העיר חשבון." },
];
const CHUKAT_WORDS = CHUKAT_ITEMS.map((item) => item.word);

function normalizeTopic(topic) {
  return topic.toLocaleLowerCase("he")
    .replace(/[\u0591-\u05C7]/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
}

function isChukatTopic(topic) {
  const normalized = normalizeTopic(topic);
  return normalized.includes("חוקת") || normalized.includes("חקת");
}

function isKorachTopic(topic) {
  const normalized = normalizeTopic(topic);
  return normalized.includes("קורח") || normalized.includes("קרח");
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
    if (isChukatTopic(topic)) {
      return json({ topic, words: CHUKAT_WORDS, questions: CHUKAT_ITEMS, players });
    }
    if (!env.AI) {
      return json({ error: "חיבור הבינה המלאכותית עדיין לא הופעל ב־Cloudflare." }, 503);
    }

    try {
      const result = await env.AI.run(MODEL, {
        messages: [
          {
            role: "system",
            content: "אתה מכין משחק בינגו בעברית לילדים בני 8 ו-10. התאם כל פריט לנושא המסוים; בסיפור או בפרשה השתמש רק בפרטים ששייכים אליהם. צור 22 פריטים שונים בנושא, כדי שיהיו לפחות 18 פריטים תקינים. לכל פריט החזר word כמושג קצר ללוח, question כרמז ברור שהתשובה לו היא המושג, ו-answer כהסבר עובדתי ופשוט לילדים במשפט אחד או שניים. שמור על רמזים ותשובות קצרים ומדויקים, בעברית פשוטה. בפרשה, השתמש רק בפרטים מהפרשה שביקשו. החזר JSON בלבד במבנה {"items":[{"word":"...","question":"...","answer":"..."}]}.",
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
      const rawItems = Array.isArray(parsed.items) ? parsed.items : Array.isArray(parsed.questions) ? parsed.questions : Array.isArray(parsed.words) ? parsed.words : Array.isArray(parsed.results) ? parsed.results : [];
      const seen = new Set();
      const items = [];
      for (const item of rawItems) {
        const wordValue = typeof item === "string" ? item : item?.word ?? item?.term ?? item?.concept ?? item?.name;
        const questionValue = typeof item === "object" && item !== null ? item.question ?? item.clue ?? item.hint : null;
        const answerValue = typeof item === "object" && item !== null ? item.answer ?? item.explanation ?? item.description ?? item.definition ?? item.fact : null;
        if (typeof wordValue !== "string" || typeof questionValue !== "string" || typeof answerValue !== "string") continue;
        const word = wordValue.trim().replace(/\s+/g, " ");
        const question = questionValue.trim().replace(/\s+/g, " ");
        const answer = answerValue.trim().replace(/\s+/g, " ");
        const key = word.toLocaleLowerCase("he");
        if (word.length < 2 || word.length > 48 || question.length < 8 || question.length > 220 || answer.length < 8 || answer.length > 360 || seen.has(key)) continue;
        seen.add(key);
        items.push({ word, question, answer });
      }
      if (items.length < 18) throw new Error("AI returned fewer than 18 usable word-question pairs");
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
