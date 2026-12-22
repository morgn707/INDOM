# INDOM

منصة **indom** للذكاء الاصطناعي باللغة العربية، مبنية بـ **Node.js / Express** ومستضافة على **Vercel**، مع دعم التثبيت كـ **PWA** على الجوال وإدارة صلاحيات مبنية على الأدوار (**RBAC**).

🔗 **الرابط المباشر:** [indom-ai.vercel.app](https://indom-ai.vercel.app)

## المزايا الأساسية
* **توجيه المحركات (`indom Engine`):** ربط **Groq** و**OpenRouter** عبر `server.js` مع آلية Fallback تلقائية.
* **حماية اللغة والهوية:** تنظيف الردود ومنع خلط الحروف أو الرموز غير العربية مع الحفاظ على هوية **indom**.
* **نظام صلاحيات RBAC:** مخطط أدوار وصلاحيات عبر `roles-permissions.json` مع مسارات `/api/permissions` و`/api/rbac/check`.
* **تسجيل دخول عبر السيرفر:** مسار `POST /api/auth/login` مع توقيع HMAC-SHA256 وقراءة بيانات الدخول من متغيرات البيئة.
* **تجربة PWA:** دعم الفتح في نافذة مستقلة (`standalone`) عبر `manifest.json`.

## هيكل الملفات
```text
.
├── index.html            # واجهة المنصة وربط PWA
├── manifest.json         # إعدادات PWA والاتجاه RTL والأيقونات
├── package.json          # الاعتماديات والسكربتات
├── roles-permissions.json# تعريف الرتب والـ 54 صلاحية
├── server.js             # السيرفر، التوجيه، المصادقة، وRBAC
└── vercel.json           # إعدادات النشر على Vercel
