# 📸 Media Upload Feature - Setup Guide

## ✅ What's Been Implemented

You can now post **photos, videos, and emojis** in Mythia! Here's what was added:

### Frontend Features
- ✅ **Image Upload** - Click the image icon to upload photos (multiple supported)
- ✅ **Video Upload** - Click the video icon to upload videos (multiple supported)
- ✅ **Emoji Picker** - Click the smile icon to add emojis to your posts
- ✅ **Media Preview** - See your images/videos before posting
- ✅ **Remove Media** - Hover over media and click X to remove
- ✅ **File Validation** - Checks file types and sizes (max 50MB per file)

### Backend Features
- ✅ **Cloudinary Integration** - Media stored in cloud
- ✅ **Upload Endpoint** - `/api/posts/upload` for media posts
- ✅ **Image Optimization** - Auto-resize to 1200x1200 max
- ✅ **Video Support** - MP4, MOV, AVI, MKV, WebM formats
- ✅ **Multiple Files** - Upload up to 10 files per post

---

## 🚀 How to Use

### 1. **Start the Servers**

Make sure both servers are running:

```bash
# From the root directory
npm run dev
```

This starts:
- Backend on `http://localhost:5000`
- Frontend on `http://localhost:5173`

### 2. **Configure Cloudinary** (IMPORTANT!)

You need Cloudinary credentials for media uploads to work:

1. **Sign up for free** at [cloudinary.com](https://cloudinary.com)
2. **Get your credentials** from the dashboard
3. **Update your `.env` file** in the root directory:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
```

### 3. **Create a Post with Media**

1. Go to `http://localhost:5173`
2. Log in to your account
3. In the "What's on your mind?" box:
   - **For Images**: Click the 📷 icon → select image(s)
   - **For Videos**: Click the 🎥 icon → select video(s)
   - **For Emojis**: Click the 😊 icon → pick emojis
4. Add text (optional if you have media)
5. Click **Post**

---

## 🎨 Features in Detail

### Image Upload
- **Supported formats**: JPG, JPEG, PNG, GIF, WebP
- **Max size**: 50MB per image
- **Auto-optimization**: Images resized to max 1200x1200
- **Multiple images**: Upload multiple at once

### Video Upload
- **Supported formats**: MP4, MOV, AVI, MKV, WebM
- **Max size**: 50MB per video
- **Auto-optimization**: Quality optimized for web
- **Multiple videos**: Upload multiple at once

### Emoji Picker
- **Full emoji library**: All standard emojis
- **Search**: Find emojis quickly
- **Categories**: Browse by category
- **Insert anywhere**: Click to insert at cursor position

### Media Preview
- **Live preview**: See media before posting
- **Remove option**: Hover and click X to remove
- **Grid layout**: Multiple media shown in grid
- **Video controls**: Play videos in preview

---

## 🔧 Troubleshooting

### "Failed to create post" Error

**Check these:**

1. **Cloudinary not configured**
   - Make sure you added Cloudinary credentials to `.env`
   - Restart the server after updating `.env`

2. **File too large**
   - Max 50MB per file
   - Compress large videos before uploading

3. **Unsupported format**
   - Images: JPG, PNG, GIF, WebP only
   - Videos: MP4, MOV, AVI, MKV, WebM only

4. **Server not running**
   - Check if backend is running on port 5000
   - Check browser console for errors

### Emoji Picker Not Showing

**Solution:**
```bash
cd client
npm install emoji-picker-react
```

### Media Not Displaying in Posts

**Check:**
- Cloudinary credentials are correct
- Media URLs are valid in the database
- Browser console for CORS errors

---

## 📝 Technical Details

### API Endpoints

**Create Post with Media:**
```
POST /api/posts/upload
Content-Type: multipart/form-data

Body:
- content: string (optional if media present)
- media: file[] (up to 10 files)
- tags: string[] (optional)
- location: string (optional)
- visibility: 'public' | 'followers' | 'private'
```

**Create Text-Only Post:**
```
POST /api/posts
Content-Type: application/json

Body:
{
  "content": "string",
  "tags": ["tag1", "tag2"],
  "visibility": "public"
}
```

### File Structure

```
client/src/components/
  └── CreatePost.jsx          # Main post creation component

server/
  ├── routes/posts.js         # Post routes (includes /upload)
  └── middleware/
      └── postUpload.js       # Multer + Cloudinary config
```

---

## 🎯 Next Steps

Now that media upload is working, you can:

1. **Test it out** - Create posts with images, videos, and emojis
2. **Customize** - Adjust file size limits or supported formats
3. **Enhance** - Add filters, stickers, or editing tools
4. **Monitor** - Check Cloudinary dashboard for usage

---

## 💡 Tips

- **Free Cloudinary tier**: 25GB storage, 25GB bandwidth/month
- **Compress videos**: Use tools like HandBrake before uploading
- **Image formats**: WebP offers best quality/size ratio
- **Multiple media**: Mix images and videos in one post

---

**Happy Posting! 🎉**
