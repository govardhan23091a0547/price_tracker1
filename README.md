# ⚡ PriceTracker.in

**India's smart price tracker** – Monitor Amazon, Flipkart, Myntra & AJIO prices. Get instant Gmail alerts when prices drop.

---

## 📁 Project Structure

```
pricetracker/
│
├── frontend/                 ← Open index.html in your browser
│   ├── index.html            ← Main UI (Flipkart/Amazon style)
│   ├── style.css             ← All styling
│   └── script.js             ← All interactivity + product data
│
├── backend/                  ← Python server
│   ├── app.py                ← Flask API server (start here)
│   ├── scraper/
│   │   ├── price_scraper.py  ← Main scraping logic (BeautifulSoup)
│   │   └── parsers.py        ← Amazon/Flipkart/Myntra/AJIO parsers
│   ├── services/
│   │   ├── tracker.py        ← Price comparison + alert logic
│   │   ├── email_service.py  ← Gmail SMTP email sender
│   │   └── scheduler.py      ← Runs checks every 6 hours
│   ├── models/
│   │   └── database.py       ← SQLite database setup
│   ├── utils/
│   │   ├── helpers.py        ← Shared utility functions
│   │   └── config.py         ← Reads settings from .env
│   ├── requirements.txt      ← Python packages to install
│   └── .env                  ← ⚠️ Your secrets go here (Gmail password)
│
├── data/
│   └── products.db           ← SQLite database (auto-created)
│
├── README.md                 ← This file
└── run.sh                    ← One-click startup script
```

---

## 🛠️ Step-by-Step Setup (No coding experience needed!)

### Step 1: Install Python

1. Go to **https://python.org/downloads**
2. Download **Python 3.10 or newer**
3. During installation, **tick "Add Python to PATH"** ✅
4. Click Install Now

To verify: Open Command Prompt and type `python --version`

---

### Step 2: Download the Project

If you have Git:
```bash
git clone <repository-url>
cd pricetracker
```

Or just download the ZIP and extract it.

---

### Step 3: Set Up Gmail for Sending Alerts

> This is needed so the app can send you price drop emails.

1. Use any Gmail account (or create a new one)
2. Enable **2-Factor Authentication**: https://myaccount.google.com/signinoptions/twosv
3. Go to **App Passwords**: https://myaccount.google.com/apppasswords
4. Select **"Mail"** → **"Windows Computer"** → Click **Generate**
5. Copy the **16-character password** shown

---

### Step 4: Configure the .env File

Open `backend/.env` in Notepad and replace the placeholders:

```env
GMAIL_USER=yourname@gmail.com
GMAIL_APP_PASSWORD=abcd efgh ijkl mnop   ← paste your app password here
```

Save the file.

---

### Step 5: Run the App

**On Windows:**
```
Double-click run.sh (if Git Bash is installed)
OR
Open Command Prompt in the project folder and type:
  cd backend
  pip install -r requirements.txt
  python app.py
```

**On Mac/Linux:**
```bash
bash run.sh
```

You'll see: `* Running on http://localhost:5000`

---

### Step 6: Open the Frontend

Simply open `frontend/index.html` in any browser (Chrome, Firefox, Edge).

That's it! 🎉

---

## 🔌 API Endpoints (for developers)

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `/api/health` | Check if server is running |
| POST | `/api/track` | Add a new product URL to track |
| GET | `/api/trackers?email=x` | Get all trackers for an email |
| DELETE | `/api/track/<id>` | Remove a tracker |
| GET | `/api/history?url=x` | Get price history for a URL |
| POST | `/api/check-now` | Manually trigger price check |

**Example – Add a tracker:**
```bash
curl -X POST http://localhost:5000/api/track \
  -H "Content-Type: application/json" \
  -d '{"url":"https://www.amazon.in/dp/B09XYZ","email":"you@gmail.com"}'
```

---

## ❓ Frequently Asked Questions

**Q: Why is the price not being found?**
A: Some sites (Myntra, AJIO) load prices using JavaScript. BeautifulSoup only reads static HTML. For these sites, the scraper may fail. A future upgrade would use Selenium to render JavaScript.

**Q: Will I get blocked by Amazon/Flipkart?**
A: The scraper uses browser headers and random delays to look like a normal visitor. For personal use with a few URLs, this works fine. Don't scrape thousands of URLs at once.

**Q: How often does it check prices?**
A: Every 6 hours by default. Change `CHECK_INTERVAL_HOURS` in `.env`.

**Q: Where is my data stored?**
A: Locally in `data/products.db` on your own computer. Nothing is sent to any cloud service.

---

## ⚠️ Legal Disclaimer

PriceTracker is a personal tool for monitoring prices. It is not affiliated with Amazon, Flipkart, Myntra, or AJIO. Web scraping may be against the Terms of Service of some websites. Use responsibly and only for personal, non-commercial purposes.

---

*Built for the Hackathon 2024 · Python + Flask + BeautifulSoup + SQLite + Gmail SMTP*
