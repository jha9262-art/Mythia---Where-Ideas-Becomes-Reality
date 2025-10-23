# Mythia - Social Media Platform

## Project Description

**Mythia** is a modern, full-stack social media platform built with the MERN stack (MongoDB, Express.js, React, Node.js) that enables users to connect, share, and communicate in real-time. The platform combines essential social networking features with a clean, intuitive user interface.

### Core Features

**User Management & Authentication**
- Secure registration and login with JWT authentication
- Mandatory profile setup with bio and profile picture upload
- Profile customization with cover photos and personal information
- User search functionality by name or username

**Content Sharing**
- Create posts with text, images, and videos (up to 10 files per post)
- Emoji picker integration for expressive content
- Media upload via Cloudinary with automatic optimization
- Like, comment, and save posts
- Real-time feed updates showing posts from followed users

**Social Interactions**
- Follow/unfollow users to curate your feed
- User discovery through Explore and Search pages
- Direct messaging with one-on-one and group chat support
- Real-time notifications for interactions
- User profiles displaying posts, followers, and following counts

**Communication**
- Real-time messaging using Socket.io
- Message button on profiles for instant chat access
- Chat history and message read receipts
- Support for text and media messages

### Technical Highlights

**Frontend**: React with Vite, TailwindCSS for styling, Zustand for state management, React Router for navigation, and Lucide React for icons.

**Backend**: Node.js with Express, MongoDB for database, Cloudinary for media storage, Socket.io for real-time features, and JWT for secure authentication.

**Key Implementations**:
- Responsive design for mobile and desktop
- Image and video optimization (max 50MB, auto-resize)
- Profile completion tracking
- Smart feed algorithm (shows all public posts for new users)
- Error handling and loading states throughout
- Protected routes and authentication middleware

### User Experience

Mythia offers a seamless onboarding experience with guided profile setup, intuitive navigation through a sidebar menu, and quick access to all features. The platform emphasizes user engagement with features like emoji reactions, media sharing, and instant messaging, creating a comprehensive social networking experience.

**Perfect for**: Building connections, sharing moments, discovering content, and staying in touch with friends and communities.
