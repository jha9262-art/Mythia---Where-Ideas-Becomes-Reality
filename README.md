# Mythia 🌍✨

**Where ideas become reality**

A modern, full-stack social media platform with multimedia sharing, real-time chat, and voice/video call capabilities. Built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.io for real-time features.

![Mythia Platform](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

---

## 🚀 Features

### Core Features
- **User Authentication** - Secure signup/login with JWT
- **User Profiles** - Customizable profiles with bio, photos, and cover images
- **Post Sharing** - Share photos, videos, files, and thoughts
- **Social Interactions** - Like, comment, share, and save posts
- **Real-time Chat** - 1-on-1 and group messaging with typing indicators
- **Voice & Video Calls** - WebRTC-powered audio/video calls
- **Notifications** - Real-time notifications for likes, comments, follows, and messages
- **Explore Feed** - Discover trending posts and new users
- **Follow System** - Follow/unfollow users and build your network
- **Search** - Find users and content across the platform
- **Privacy Controls** - Block users, private accounts, and post visibility settings

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI library
- **React Router** - Client-side routing
- **Zustand** - State management
- **TailwindCSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **Axios** - HTTP client
- **Socket.io Client** - Real-time communication
- **React Hot Toast** - Notifications
- **Vite** - Fast build tool

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **Socket.io** - Real-time engine
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads
- **Cloudinary** - Media storage (optional)

---

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd mythia
```

### 2. Install Dependencies

#### Install root dependencies
```bash
npm install
```

#### Install client dependencies
```bash
cd client
npm install
cd ..
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/mythia

# JWT Secret (change this!)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Cloudinary (optional - for media uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password

# Frontend URL
CLIENT_URL=http://localhost:5173
```

Create a `.env` file in the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 4. Start MongoDB

If using local MongoDB:
```bash
mongod
```

Or use MongoDB Atlas (cloud) and update the `MONGODB_URI` in `.env`

### 5. Run the Application

#### Development mode (runs both server and client)
```bash
npm run dev
```

#### Or run separately:

**Backend:**
```bash
npm run server
```

**Frontend:**
```bash
npm run client
```

### 6. Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api
- **Health Check:** http://localhost:5000/api/health

---

## 📁 Project Structure

```
mythia/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # Utilities (API, socket, utils)
│   │   ├── store/         # State management
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── server/                # Node.js backend
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── socket/           # Socket.io handlers
│   └── index.js          # Server entry point
│
├── .env.example          # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

---

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users/search?q={query}` - Search users
- `GET /api/users/:username` - Get user profile
- `PUT /api/users/profile` - Update profile
- `POST /api/users/:userId/follow` - Follow/unfollow user
- `POST /api/users/:userId/block` - Block/unblock user
- `GET /api/users/explore/suggestions` - Get user suggestions

### Posts
- `POST /api/posts` - Create post
- `GET /api/posts/feed` - Get user feed
- `GET /api/posts/explore` - Get explore feed
- `GET /api/posts/:postId` - Get single post
- `PUT /api/posts/:postId` - Update post
- `DELETE /api/posts/:postId` - Delete post
- `POST /api/posts/:postId/like` - Like/unlike post
- `POST /api/posts/:postId/comment` - Add comment
- `POST /api/posts/:postId/save` - Save/unsave post

### Chat
- `GET /api/chat` - Get all chats
- `POST /api/chat` - Create chat
- `GET /api/chat/:chatId` - Get chat messages
- `POST /api/chat/:chatId/message` - Send message
- `PUT /api/chat/:chatId/read` - Mark as read
- `DELETE /api/chat/:chatId` - Delete chat

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

---

## 🔄 Real-time Events (Socket.io)

### Client → Server
- `user:online` - User comes online
- `chat:join` - Join chat room
- `chat:leave` - Leave chat room
- `message:send` - Send message
- `typing:start` - Start typing
- `typing:stop` - Stop typing
- `call:initiate` - Start call
- `call:answer` - Answer call
- `call:reject` - Reject call
- `call:end` - End call

### Server → Client
- `user:status` - User online/offline status
- `message:received` - New message
- `typing:update` - Typing indicator
- `notification:new` - New notification
- `call:incoming` - Incoming call
- `call:answered` - Call answered
- `call:rejected` - Call rejected
- `call:ended` - Call ended

---

## 🎨 UI Components

- **Sidebar** - Navigation menu
- **PostCard** - Display posts with interactions
- **CreatePost** - Create new posts
- **Layout** - Main app layout wrapper
- Modern, responsive design with TailwindCSS
- Smooth animations and transitions
- Mobile-friendly interface

---

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- Input validation
- XSS protection
- CORS configuration
- Environment variable protection

---

## 🚧 Future Enhancements

- [ ] Stories feature (24-hour posts)
- [ ] Live streaming
- [ ] Advanced search filters
- [ ] Post analytics
- [ ] Multiple media uploads per post
- [ ] Emoji reactions
- [ ] Message encryption
- [ ] Push notifications
- [ ] Progressive Web App (PWA)
- [ ] Dark mode
- [ ] Multi-language support
- [ ] AI-powered content recommendations

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License.

---

## 👨‍💻 Developer

Built with ❤️ by the Mythia team

---

## 📧 Support

For support, email support@mythia.com or open an issue in the repository.

---

## 🙏 Acknowledgments

- React team for the amazing library
- MongoDB for the flexible database
- Socket.io for real-time capabilities
- TailwindCSS for the beautiful styling
- All open-source contributors

---

**Mythia - Where ideas become reality 🌍✨**
