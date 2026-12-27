# ✨ Moments — Every Moment Deserves to Be Remembered

Moments is a digital memory-sharing platform designed to help people preserve meaningful experiences, celebrate relationships, and revisit memories in the future.

From personalized digital greetings to collaborative memory spaces and time capsules, Moments brings life's little moments together in one place.

## 🌙 Features

### 💌 Personalized Greetings
- Create beautiful, personalized digital greeting cards.
- Choose from different visual themes.
- Share greetings through unique links.
- Allow recipients to send replies and reactions.
- Track greeting views and engagement.

### ⏳ Time Capsules
- Create personal time capsules.
- Write letters to your future self.
- Set future unlock dates.
- Support private and shared capsules.
- Organize memories, goals, and predictions.

### 🫶 Shared Memories
- Create collaborative memory spaces.
- Invite other users to contribute.
- Build a shared memory timeline.
- React to memories with emojis.
- View space members and their roles.

### 🚀 Planned Features
- Photo and video uploads.
- AI-powered greeting generation.
- AI memory story generation.
- Personalized year-in-review.
- Notifications and reminders.

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| Storage | Supabase Storage (planned) |

## 🏗️ Project Structure

```text
Moments/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── Pages/
│   │   ├── assets/
│   │   ├── lib/
│   │   ├── App.tsx
│   │   └── index.css
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/MahikaMishra27/Moments.git
cd Moments
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Start the frontend:

```bash
npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SECRET_KEY=your_supabase_secret_key
```

Start the backend:

```bash
uvicorn main:app --port 8000
```

Backend API documentation:

```text
http://127.0.0.1:8000/docs
```

**Important:** Never commit your `.env` files or expose your Supabase secret key.

## 🎨 Design Philosophy

Moments follows a premium, minimal visual identity featuring:

- Midnight navy backgrounds.
- Champagne gold accents.
- Elegant typography.
- Smooth animations and transitions.
- Responsive layouts.
- A warm, personal user experience.

## 🔮 Vision

The goal of Moments is to build more than just a greeting website.

It aims to become a personal digital space where people can preserve experiences, create meaningful connections, and revisit the memories that matter most.

---

**Built with ❤️ and a little bit of nostalgia.**

*Moments — Made for memories that last.*
