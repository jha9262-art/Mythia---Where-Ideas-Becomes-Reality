# 🚀 Mythia Quick Start Guide

Get Mythia up and running in 5 minutes!

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js (v16+) - Check with `node --version`
- ✅ MongoDB installed or MongoDB Atlas account
- ✅ npm or yarn package manager

---

## Step-by-Step Setup

### 1️⃣ Install Dependencies (2 minutes)

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 2️⃣ Configure Environment (1 minute)

**Backend:** Copy `.env.example` to `.env` and update:

```bash
cp .env.example .env
```

**Minimum required settings in `.env`:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mythia
JWT_SECRET=change_this_to_a_random_secret_key
CLIENT_URL=http://localhost:5173
```

**Frontend:** Create `client/.env`:
```bash
cd client
cp .env.example .env
cd ..
```

### 3️⃣ Start MongoDB (30 seconds)

**Option A - Local MongoDB:**
```bash
mongod
```

**Option B - MongoDB Atlas:**
- Use your Atlas connection string in `MONGODB_URI`

### 4️⃣ Run the Application (30 seconds)

```bash
# Start both frontend and backend
npm run dev
```

**Or run separately:**
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

### 5️⃣ Access Mythia (10 seconds)

Open your browser:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api/health

---

## 🎉 You're Ready!

1. **Sign Up** - Create your first account
2. **Create a Post** - Share your first thought
3. **Explore** - Discover other users
4. **Chat** - Start a conversation

---

## 🐛 Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
mongosh

# Or restart MongoDB service
# Windows: net start MongoDB
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### Port Already in Use
```bash
# Change PORT in .env file
PORT=5001
```

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules client/node_modules
npm install
cd client && npm install
```

### CORS Errors
- Ensure `CLIENT_URL` in backend `.env` matches your frontend URL
- Check that both servers are running

---

## 📚 Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Check out the [API documentation](#) 
- Explore the codebase structure
- Start building features!

---

## 💡 Quick Tips

- **Default Port:** Frontend runs on 5173, Backend on 5000
- **Hot Reload:** Both frontend and backend support hot reload
- **Database:** MongoDB creates the database automatically
- **Test Data:** Create multiple accounts to test social features

---

**Need Help?** Open an issue or check the troubleshooting section in README.md

**Happy Coding! 🌍✨**
