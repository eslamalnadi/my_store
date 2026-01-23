# نشر متجر السفيرة على Render

## الطريقة الأولى: النشر التلقائي (الأسهل)

### الخطوة 1: رفع الملفات على GitHub
1. أنشئ حساب على [GitHub](https://github.com) إن لم يكن لديك
2. أنشئ repository جديد
3. ارفع جميع ملفات المشروع عليه

### الخطوة 2: النشر على Render
1. اذهب إلى [Render Dashboard](https://dashboard.render.com)
2. اضغط **New** → **Blueprint**
3. اربط حساب GitHub واختر الـ repository
4. Render سيقرأ ملف `render.yaml` وينشئ كل شيء تلقائياً

### الخطوة 3: إعداد كلمة مرور المدير
1. بعد النشر، اذهب لإعدادات الـ Web Service
2. في قسم **Environment**، أضف:
   - `ADMIN_PASSWORD` = كلمة المرور التي تريدها

---

## الطريقة الثانية: النشر اليدوي

### 1. إنشاء قاعدة البيانات
1. في Render Dashboard، اضغط **New** → **PostgreSQL**
2. الاسم: `alsafira-db`
3. Plan: **Free**
4. اضغط **Create Database**
5. انسخ **Internal Database URL**

### 2. إنشاء Web Service
1. اضغط **New** → **Web Service**
2. اربط GitHub repository
3. الإعدادات:
   - **Name**: `alsafira-store`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`

### 3. إضافة Environment Variables
في قسم Environment، أضف:
| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | (الـ Internal URL من قاعدة البيانات) |
| `SESSION_SECRET` | (أي نص عشوائي طويل) |
| `ADMIN_PASSWORD` | (كلمة مرور لوحة التحكم) |

### 4. النشر
اضغط **Create Web Service** وانتظر اكتمال البناء.

---

## بعد النشر

1. **إعداد قاعدة البيانات**: 
   - افتح الموقع مرة واحدة ليتم إنشاء الجداول تلقائياً

2. **الدخول للوحة التحكم**:
   - اذهب إلى `/admin`
   - استخدم كلمة المرور التي أضفتها في `ADMIN_PASSWORD`

3. **ربط دومين خاص** (اختياري):
   - في إعدادات Web Service → Custom Domains
   - أضف الدومين الخاص بك

---

## ملاحظات مهمة

- الخطة المجانية في Render تنام بعد 15 دقيقة من عدم الاستخدام
- أول طلب بعد النوم يستغرق 30-60 ثانية
- للأداء الأفضل، استخدم خطة مدفوعة

## الدعم
للمساعدة، تواصل مع [Render Support](https://render.com/docs)
