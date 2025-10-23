# Avatar Upload Feature Setup Guide

## Overview
This guide explains the newly implemented avatar/profile picture upload functionality.

## What Was Added

### Backend Changes

1. **Upload Middleware** (`server/middleware/upload.js`)
   - Multer configuration with Cloudinary storage
   - Image validation (type and size)
   - Automatic image optimization (500x500px)
   - 5MB file size limit

2. **New API Routes** (`server/routes/users.js`)
   - `POST /api/users/upload/avatar` - Upload profile picture
   - Uses multipart/form-data

### Frontend Changes

1. **API Functions** (`client/src/lib/api.js`)
   - `userAPI.uploadAvatar(formData)` - Upload avatar

2. **EditProfile Component** (`client/src/components/EditProfile.jsx`)
   - Modal dialog for editing profile
   - Avatar upload with preview
   - Real-time image upload
   - Form validation
   - Loading states

3. **Profile Page Updates** (`client/src/pages/Profile.jsx`)
   - Integrated EditProfile modal
   - "Edit Profile" button now functional

## Environment Variables Required

Add these to your `.env` file:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### How to Get Cloudinary Credentials

1. Go to [cloudinary.com](https://cloudinary.com)
2. Sign up for a free account
3. Go to Dashboard
4. Copy your Cloud Name, API Key, and API Secret
5. Add them to your `.env` file

## Installation

1. Install the new dependency:
```bash
npm install
```

2. Make sure your `.env` file has Cloudinary credentials

3. Restart your server:
```bash
npm run dev
```

## How to Use

### For Users

1. Go to your profile page
2. Click "Edit Profile" button
3. Click the camera icon on your avatar to upload a new profile picture
4. Image is uploaded immediately when selected
5. Update other profile fields (name, bio, privacy)
6. Click "Save Changes" to save text changes

### Features

- **Instant Upload**: Images upload immediately when selected
- **Preview**: See your new image before saving
- **Validation**: Only image files accepted, max 5MB
- **Optimization**: Images automatically resized to 500x500px
- **Cloud Storage**: Images stored on Cloudinary CDN
- **Loading States**: Visual feedback during upload

## File Structure

```
mythia/
├── server/
│   ├── middleware/
│   │   └── upload.js          # NEW - Multer + Cloudinary config
│   └── routes/
│       └── users.js           # UPDATED - Added upload routes
├── client/
│   └── src/
│       ├── components/
│       │   └── EditProfile.jsx # NEW - Profile edit modal
│       ├── lib/
│       │   └── api.js         # UPDATED - Added upload functions
│       └── pages/
│           └── Profile.jsx    # UPDATED - Added modal integration
└── package.json               # UPDATED - Added multer-storage-cloudinary
```

## API Endpoints

### Upload Avatar
```
POST /api/users/upload/avatar
Authorization: Bearer <token>
Content-Type: multipart/form-data

Body:
- avatar: File (image)

Response:
{
  "success": true,
  "message": "Profile picture updated successfully",
  "profilePicture": "https://res.cloudinary.com/...",
  "user": { ... }
}
```


## Troubleshooting

### "No file uploaded" Error
- Make sure you're selecting an image file
- Check that the file input is working correctly

### "Failed to upload" Error
- Verify Cloudinary credentials in `.env`
- Check that the file is under 5MB
- Ensure the file is a valid image format (JPG, PNG, GIF, WEBP)

### Images Not Showing
- Check browser console for errors
- Verify Cloudinary URLs are accessible
- Check that the user object is being updated correctly

### Upload Takes Too Long
- Large images are automatically optimized
- Check your internet connection
- Cloudinary free tier has rate limits

## Security Notes

- File type validation on both client and server
- File size limit enforced (5MB)
- Images stored in `mythia/profiles` folder on Cloudinary
- Authentication required for all upload endpoints
- Automatic image optimization prevents oversized uploads

## Default Behavior

- New users get a default avatar from Cloudinary
- Fallback to placeholder if profile picture is missing

## Future Enhancements

Potential improvements:
- Image cropping tool
- Multiple image formats
- Drag and drop upload
- Progress bar for large uploads
- Image filters/effects
- Delete uploaded images
