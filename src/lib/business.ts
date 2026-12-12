export const BUSINESS = {
  name: 'FullBody – נדב אונגר',
  owner: 'נדב אונגר',
  taxId: '200353720',
  address: 'רחוב זרחין 1, קומה 3, רעננה 4366238',
  addressNote: 'משרד בלבד – אין קבלת קהל ואין איסוף עצמי',
  phone: '054-2008578',
  phoneHref: 'tel:0542008578',
  whatsapp: 'https://wa.me/972542008578',
  email: 'info@fullbody.co.il',
  emailHref: 'mailto:info@fullbody.co.il',
  hours: "א'-ה' 09:00-18:00, ו' 09:00-13:00",
  disclosure: 'FullBody – נדב אונגר, עוסק מורשה 200353720. מפיץ עצמאי מורשה של Herbalife. האתר אינו האתר הרשמי של חברת Herbalife ואינו חלק ממנה.',
} as const;

export const STORE_POLICIES = {
  refund: 'https://shop.fullbody.co.il/policies/refund-policy',
  shipping: 'https://shop.fullbody.co.il/policies/shipping-policy',
} as const;

export const HERBALIFE_CONTACT_INTRO = `אני ${BUSINESS.owner.split(' ')[0]}, מפיץ עצמאי של הרבלייף. שלחו הודעה ונבנה יחד שגרה שמתאימה לכם – איזה מוצר, כמה ומתי. בלי התחייבות.`;

export const MEDICAL_DISCLAIMER = 'המידע אינו מהווה ייעוץ רפואי. המוצרים אינם מיועדים לאבחן, לטפל, לרפא או למנוע מחלה. תוצאות משתנות מאדם לאדם. בהריון, הנקה, מצב רפואי או נטילת תרופות – יש להתייעץ עם רופא.';
export const ARTICLE_MEDICAL_DISCLAIMER = 'המידע אינו מהווה ייעוץ רפואי. בהריון, הנקה, מצב רפואי או נטילת תרופות – יש להתייעץ עם רופא.';
export const COOKBOOK_AFFILIATE_DISCLOSURE = 'קישורי שותפים: ייתכן שנקבל עמלה על רכישות, בלי עלות נוספת עבורכם.';
export const TRANSPARENCY_DISCLOSURE = 'גילוי נאות: אני מפיץ עצמאי של Herbalife, ולכן חלק מהמוצרים שאני ממליץ עליהם נמכרים בחנות שלי. הטיפים כאן הם דעתי האישית והכנה, ואני ממליץ גם על פתרונות שאינם מוצרים שלי כשהם מתאימים יותר. חלק מהקישורים באתר הם קישורי שותפים (למשל ל-iHerb). אם תרכשו דרכם, ייתכן שנקבל עמלה – בלי עלות נוספת עבורכם. ההמלצות שלנו לא תלויות בכך.';