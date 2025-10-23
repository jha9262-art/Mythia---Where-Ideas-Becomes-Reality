# 🔧 Mythia Troubleshooting Guide

## Common Issues and Solutions

### 🚫 "Failed to load feed"

**Possible Causes:**

1. **Servers not running**
   - Backend server must be on port 5000
   - Frontend server must be on port 5173

2. **Not logged in**
   - Feed requires authentication
   - Check if you're logged in

3. **Database connection issue**
   - MongoDB must be running

**Solutions:**

```bash
# 1. Check if MongoDB is running
tasklist | findstr mongod

# If not running, start it:
net start MongoDB

# 2. Start the development servers
npm run dev

# 3. Check if servers are running
# Backend: http://localhost:5000/api/health
# Frontend: http://localhost:5173
```

**What I Fixed:**
- ✅ Added better error logging in Home.jsx
- ✅ Improved feed logic to show public posts when not following anyone
- ✅ Added detailed error messages from server

---

### 📸 "Failed to create post" (Media Upload)

**Possible Causes:**

1. **Cloudinary not configured**
2. **File too large (>50MB)**
3. **Unsupported file format**
4. **Server not running**

**Solutions:**

```bash
# 1. Configure Cloudinary in .env file:
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# 2. Restart server after updating .env
# Stop the server (Ctrl+C) then:
npm run dev

# 3. Check file requirements:
# Images: JPG, PNG, GIF, WebP (max 50MB)
# Videos: MP4, MOV, AVI, MKV, WebM (max 50MB)
```

---

### 🔐 Authentication Issues

**"No authentication token" or "Token is not valid"**

**Solutions:**

1. **Clear browser storage and re-login:**
   ```javascript
   // In browser console:
   localStorage.clear()
   // Then refresh and login again
   ```

2. **Check JWT_SECRET in .env:**
   ```env
   JWT_SECRET=your_super_secret_key_here
   ```

3. **Verify token is being sent:**
   - Open browser DevTools → Network tab
   - Check request headers for `Authorization: Bearer <token>`

---

### 🗄️ Database Connection Errors

**"MongoDB connection error"**

**Solutions:**

```bash
# Windows:
net start MongoDB

# Check if MongoDB is running:
mongosh
# If it connects, MongoDB is running

# Check connection string in .env:
MONGODB_URI=mongodb://localhost:27017/mythia
```

**Alternative: Use MongoDB Atlas (Cloud)**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mythia
```

---

### 🌐 CORS Errors

**"Access to XMLHttpRequest has been blocked by CORS policy"**

**Solutions:**

1. **Check CLIENT_URL in backend .env:**
   ```env
   CLIENT_URL=http://localhost:5173
   ```

2. **Ensure both servers are running:**
   - Backend: http://localhost:5000
   - Frontend: http://localhost:5173

3. **Restart servers after changing .env**

---

### 📦 Module Not Found Errors

**"Cannot find module 'emoji-picker-react'" or similar**

**Solutions:**

```bash
# Reinstall all dependencies:

# Backend:
npm install

# Frontend:
cd client
npm install
cd ..

# If still having issues, delete node_modules:
rm -rf node_modules client/node_modules
npm install
cd client && npm install
```

---

### 🎨 Emoji Picker Not Showing

**Solutions:**

```bash
cd client
npm install emoji-picker-react
```

Then restart the frontend server.

---

### 🖼️ Media Not Displaying in Posts

**Possible Causes:**

1. **Cloudinary credentials incorrect**
2. **Media URLs broken**
3. **CORS issue with Cloudinary**

**Solutions:**

1. **Verify Cloudinary credentials:**
   - Login to cloudinary.com
   - Check dashboard for correct credentials
   - Update .env file

2. **Check browser console for errors:**
   - Look for 404 or CORS errors
   - Check if image URLs are valid

3. **Test Cloudinary upload manually:**
   ```bash
   # In browser console after uploading:
   console.log(post.media)
   # Should show array of media objects with valid URLs
   ```

---

## 🔍 Debugging Steps

### 1. Check Server Status

```bash
# Check if backend is running:
curl http://localhost:5000/api/health

# Should return: {"status":"ok","message":"Mythia API is running 🌍✨"}
```

### 2. Check Browser Console

Open DevTools (F12) and check:
- **Console tab**: Look for JavaScript errors
- **Network tab**: Check API requests and responses
- **Application tab**: Check localStorage for auth token

### 3. Check Server Logs

Look at the terminal where servers are running:
- Backend logs show API requests and errors
- Frontend logs show build errors

### 4. Test API Endpoints

Use browser or Postman to test:

```bash
# Health check
GET http://localhost:5000/api/health

# Get feed (requires auth token)
GET http://localhost:5000/api/posts/feed
Headers: Authorization: Bearer <your_token>
```

---

## 📋 Pre-Flight Checklist

Before reporting an issue, verify:

- [ ] MongoDB is running
- [ ] Backend server is running on port 5000
- [ ] Frontend server is running on port 5173
- [ ] .env file exists with all required variables
- [ ] Dependencies are installed (npm install)
- [ ] You're logged in (check localStorage for token)
- [ ] Browser console shows no errors
- [ ] Cloudinary credentials are correct (for media uploads)

---

## 🆘 Still Having Issues?

### Check These Files:

1. **`.env` file** - Ensure all variables are set
2. **Browser console** - Look for error messages
3. **Server logs** - Check terminal output
4. **Network tab** - See which API calls are failing

### Get Detailed Error Info:

The app now has enhanced error logging:
- Check browser console for detailed error messages
- Server logs show full error stack traces
- Toast notifications show specific error messages

---

## 💡 Quick Fixes

### Reset Everything:

```bash
# 1. Stop all servers (Ctrl+C)

# 2. Clear node_modules
rm -rf node_modules client/node_modules

# 3. Reinstall dependencies
npm install
cd client && npm install && cd ..

# 4. Restart MongoDB
net start MongoDB

# 5. Start servers
npm run dev
```

### Reset Database (WARNING: Deletes all data):

```bash
mongosh
use mythia
db.dropDatabase()
exit
```

Then restart the server and create a new account.

---

**Need more help?** Check the error message in:
1. Browser console (F12)
2. Server terminal logs
3. Toast notification messages

All error messages now include specific details about what went wrong!
