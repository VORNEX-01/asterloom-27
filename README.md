# ASTERLOOM 27

**A practical workspace for keeping client work in order.**

ASTERLOOM 27 is a full-stack portfolio project built around the everyday work of a small studio or service team: clients, projects, tasks, deadlines and reporting in one place.

It is a working product prototype, not a commercial service or a client case study. The names, organisations, activity and revenue shown in the demo are fictional sample data.

[English](#english) · [فارسی](#فارسی)

---

## English

### What you can do

- **Overview:** see project activity, key numbers and upcoming deadlines.
- **Projects:** create and manage projects, track progress, status and due dates.
- **Tasks:** organise work across To do, In progress and Done, with priorities and deadlines.
- **Clients:** keep client and contact details together.
- **Reports:** review workspace data and export CSV reports.
- **Read-only public preview:** explore an isolated sample workspace without changing its data.

### Built with

| Area | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite |
| UI | Custom CSS, Lucide React |
| Charts | Recharts |
| Backend | Python, Django, Django REST Framework |
| Authentication | Token authentication |
| Database | SQLite locally, PostgreSQL in hosted environments |

### Try the demo

- **Preview account:** `viewer`
- **Password:** `AsterloomViewer!2026`

The preview account is read-only. Its workspace is separate from the local development account. Please use only the sample data provided.

### Run it locally

You’ll need Python and Node.js installed.

**1. Start the backend**

From the project root:

```powershell
cd backend
..\.venv\Scripts\python.exe manage.py migrate
..\.venv\Scripts\python.exe seed_demo.py
..\.venv\Scripts\python.exe manage.py runserver
```

**2. Start the frontend** in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open http://127.0.0.1:5173.

For a fresh Python environment, install the packages from `backend/requirements.txt` first. Copy the relevant `.env.example` file and set environment variables for your setup.

### Project notes

- The API enforces record ownership on the backend.
- The public preview is restricted to read-only HTTP methods by the backend, not just by hidden UI controls.
- The health endpoint is available at `/health/`.
- PostgreSQL can be configured through `DATABASE_URL`.
- Deployment examples and environment notes are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

### Scope

This is a portfolio MVP. It is not presented as a production-ready SaaS. A real commercial release would need further work on team and organisation permissions, account recovery, token lifecycle, monitoring, backups, privacy and legal review, and a dedicated security assessment.

### Documentation

- [API reference](docs/API_REFERENCE.md)
- [Deployment notes](docs/DEPLOYMENT.md)
- [Persian project guide](docs/PROJECT_GUIDE_FA.md)
- [Image credits](docs/ASSET_CREDITS.md)

### License

The application source code is released under the MIT License. See [LICENSE](LICENSE). The bundled photographic assets are separately credited in [docs/ASSET_CREDITS.md](docs/ASSET_CREDITS.md) and remain subject to their respective terms.

---

## فارسی

**یک فضای کاری ساده برای نظم دادن به کارهای یک تیم کوچک.**

ASTERLOOM 27 یک پروژه فول‌استک نمونه‌کار است که برای مدیریت کارهای روزمره یک استودیو یا کسب‌وکار خدماتی ساخته شده؛ از اطلاعات مشتری‌ها و پروژه‌ها گرفته تا وظایف، مهلت تحویل و گزارش‌ها.

این پروژه یک نمونه عملی برای نمایش توانایی‌های فنی است، نه یک سرویس تجاری فعال یا نمونه‌کار متعلق به یک مشتری واقعی. تمام نام‌ها، شرکت‌ها، فعالیت‌ها و اعداد مالی داخل نسخه نمایشی، داده‌های فرضی هستند.

### امکانات

- **داشبورد:** مرور وضعیت پروژه‌ها، فعالیت‌های اخیر و مهلت‌های نزدیک.
- **پروژه‌ها:** ساخت و مدیریت پروژه، تعیین وضعیت، درصد پیشرفت و تاریخ تحویل.
- **وظایف:** مدیریت کارها در سه مرحله «برای انجام»، «در حال انجام» و «انجام‌شده»، همراه با اولویت و مهلت.
- **مشتری‌ها:** ثبت و مدیریت اطلاعات تماس مشتری‌ها.
- **گزارش‌ها:** مشاهده اطلاعات فضای کاری و خروجی گرفتن CSV.
- **نسخه نمایشی فقط‌خواندنی:** بررسی محیط نمونه بدون امکان تغییر اطلاعات.

### فناوری‌های استفاده‌شده

React، TypeScript، Vite، CSS، Python، Django، Django REST Framework، Recharts و SQLite/PostgreSQL.

### ورود به نسخه نمایشی

- نام کاربری: `viewer`
- رمز عبور: `AsterloomViewer!2026`

این حساب فقط برای مشاهده است و فضای کاری جداگانه‌ای از حساب توسعه محلی دارد. لطفاً اطلاعات واقعی یا شخصی وارد نکنید.

### اجرای پروژه روی سیستم شخصی

برای اجرا به Python و Node.js نیاز دارید.

**۱. اجرای بک‌اند**

از پوشه اصلی پروژه:

```powershell
cd backend
..\.venv\Scripts\python.exe manage.py migrate
..\.venv\Scripts\python.exe seed_demo.py
..\.venv\Scripts\python.exe manage.py runserver
```

**۲. اجرای فرانت‌اند** در یک ترمینال جداگانه:

```powershell
cd frontend
npm install
npm run dev
```

سپس آدرس http://127.0.0.1:5173 را باز کنید.

### چند نکته فنی

- کنترل دسترسی به اطلاعات در سمت بک‌اند انجام می‌شود.
- محدودیت فقط‌خواندنی حساب عمومی در API هم اعمال شده و صرفاً به مخفی بودن دکمه‌ها وابسته نیست.
- مسیر بررسی سلامت بک‌اند: `/health/`
- امکان استفاده از PostgreSQL با متغیر محیطی `DATABASE_URL` وجود دارد.
- راهنمای API، استقرار و توضیحات تکمیلی در پوشه `docs` قرار دارند.

### محدوده پروژه

این نسخه یک MVP برای نمونه‌کار است و نباید به‌عنوان محصول تجاری آماده استفاده معرفی شود. برای انتشار تجاری، امکاناتی مثل سطح دسترسی تیمی، بازیابی حساب، مدیریت چرخه عمر توکن، مانیتورینگ، پشتیبان‌گیری و بررسی امنیتی باید کامل‌تر شوند.

---

**Built by VΩRNEX**
