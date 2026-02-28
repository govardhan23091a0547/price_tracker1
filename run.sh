#!/bin/bash
# Just run:  bash run.sh   (or on Windows: python backend/app.py)
# Packages auto-install. No manual pip needed.

echo ""
echo "⚡ PriceTracker – Starting..."
echo ""

cd "$(dirname "$0")/backend" || exit 1
mkdir -p ../data

if grep -q "your-gmail@gmail.com" .env 2>/dev/null; then
    echo "⚠️  Gmail not configured in backend/.env — email alerts won't work."
    echo ""
fi

echo "🚀 Starting server (packages will auto-install on first run)..."
echo "🌐 Open frontend/index.html in your browser after this starts."
echo ""
python3 app.py
