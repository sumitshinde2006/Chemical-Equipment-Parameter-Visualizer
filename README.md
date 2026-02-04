# Chemical Equipment Parameter Visualizer

A **Hybrid Web + Desktop Application** for visualizing and analyzing chemical equipment parameters with a shared Django REST backend.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [API Endpoints](#api-endpoints)
- [CSV Format](#csv-format)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

**Chemical Equipment Parameter Visualizer** is a full-stack application designed to:

- Upload equipment CSV data
- Store and persist the **last 5 datasets**
- Display statistical summaries (avg flowrate, pressure, temperature)
- Visualize equipment type distributions
- Generate PDF reports
- Provide both **web** and **desktop** interfaces consuming the same backend

---

## 🛠 Tech Stack

| Component | Technology |
|-----------|-----------|
| **Backend** | Django 3.2+, Django REST Framework |
| **Database** | SQLite |
| **Web Frontend** | React 18, Chart.js, Axios |
| **Desktop Frontend** | PyQt5, Matplotlib |
| **Data Processing** | Pandas |
| **PDF Reports** | ReportLab |
| **Authentication** | HTTP Basic Auth |

---

## 📂 Project Structure

```
chemical-equipment-visualizer/
├── backend/
│   ├── equipment_visualizer/
│   ├── api/
│   ├── manage.py
│   ├── db.sqlite3
│   └── requirements.txt
├── web-frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── node_modules/
├── desktop-frontend/
│   ├── main.py
│   └── requirements.txt
├── sample_equipment_data.csv
├── README.md
└── .gitignore
```

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.8+**
- **Node.js 14+** (for web frontend)

### Default credentials (dev)

- **Username**: `admin`
- **Password**: `adminpass`

> These are development credentials created for local testing.  
> For production or shared deployments, create your own superuser and update the password.

### 1. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate  # Windows
# source .venv/bin/activate  # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Start server
python manage.py runserver 127.0.0.1:8000
```

Backend: **http://127.0.0.1:8000**

---

### 2. Web Frontend Setup

```bash
cd web-frontend

# Install dependencies
npm install

# Start dev server
npm start
```

Web App: **http://localhost:3000**

---

### 3. Desktop Frontend Setup

```bash
cd desktop-frontend

# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Run app
python main.py
```

---

## 📊 CSV Format

Upload CSV files with these columns:

```
Equipment Name,Type,Flowrate,Pressure,Temperature
Pump A,Pump,10.5,1.2,75.0
Valve B,Valve,0.0,0.5,60.0
```

**Required Columns:**
- `Equipment Name`
- `Type`
- `Flowrate` (float)
- `Pressure` (float)
- `Temperature` (float)

---

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| **POST** | `/api/upload/` | Upload CSV | ✅ Required |
| **GET** | `/api/summary/latest/` | Latest summary | ❌ Optional |
| **GET** | `/api/history/` | Last 5 datasets | ✅ Required |
| **GET** | `/api/report/pdf/` | Download PDF | ✅ Required |

### Example: Upload CSV

```bash
curl -X POST http://127.0.0.1:8000/api/upload/ \
  -u username:password \
  -F "file=@sample_equipment_data.csv"
```

### Example Response

```json
{
  "id": 1,
  "uploaded_at": "2026-02-04T10:30:00Z",
  "total_records": 5,
  "avg_flowrate": 9.2,
  "avg_pressure": 1.14,
  "avg_temperature": 76.0,
  "type_distribution": {"Pump": 2, "Valve": 1}
}
```

---

## 🔐 Authentication

Uses HTTP Basic Auth. Create a superuser:

```bash
cd backend
python manage.py createsuperuser
```

Use these credentials to login in web or desktop frontend.

---

## 💾 Data Storage

- **Max Datasets**: 5 (auto-deletes older ones)
- **Database**: SQLite
- **Persistence**: All uploads saved in database

---

## 🐛 Troubleshooting

### Port 8000 in use
```bash
python manage.py runserver 127.0.0.1:8001
```

### Web Frontend: npm errors
```bash
cd web-frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

### Desktop: PyQt5 errors
```bash
pip install PyQt5 --upgrade
```

### CORS errors on React
Add to backend `settings.py`:
```python
pip install django-cors-headers
```

Then add to INSTALLED_APPS and MIDDLEWARE in settings.

---

## 📝 Sample Data

Use `sample_equipment_data.csv` for testing.

---

## 🔗 References

- [Django Docs](https://docs.djangoproject.com/)
- [React Docs](https://react.dev/)
- [PyQt5 Docs](https://doc.qt.io/qtforpython/)
- [Chart.js](https://www.chartjs.org/)

---

**Built with Python & React** ⚡
