# 🚀 Mythia Deployment Guide

Complete guide for deploying Mythia to production.

---

## 📋 Pre-Deployment Checklist

- [ ] All features tested locally
- [ ] Environment variables configured
- [ ] Database backup created
- [ ] SSL certificates ready
- [ ] Domain name configured
- [ ] CDN setup for media (optional)
- [ ] Monitoring tools ready

---

## 🌐 Deployment Options

### Option 1: Traditional VPS (DigitalOcean, AWS EC2, Linode)

#### Backend Deployment

**1. Server Setup**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod

# Install PM2 for process management
sudo npm install -g pm2
```

**2. Deploy Backend**
```bash
# Clone repository
git clone <your-repo-url>
cd mythia

# Install dependencies
npm install

# Create production .env
nano .env
# Add production environment variables

# Start with PM2
pm2 start server/index.js --name mythia-backend
pm2 save
pm2 startup
```

**3. Setup Nginx Reverse Proxy**
```bash
sudo apt install nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/mythia
```

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/mythia /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

**4. Setup SSL with Let's Encrypt**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

#### Frontend Deployment

**Option A: Build and Serve with Nginx**
```bash
cd client
npm install
npm run build

# Copy build to web root
sudo cp -r dist/* /var/www/mythia/

# Nginx config for frontend
sudo nano /etc/nginx/sites-available/mythia-frontend
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    root /var/www/mythia;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**Option B: Deploy to Vercel/Netlify**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd client
vercel --prod
```

---

### Option 2: Docker Deployment

**1. Create Dockerfile for Backend**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 5000
CMD ["node", "server/index.js"]
```

**2. Create Dockerfile for Frontend**
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**3. Docker Compose**
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6
    volumes:
      - mongo-data:/data/db
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password

  backend:
    build: .
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://admin:password@mongodb:27017/mythia?authSource=admin
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - mongodb

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mongo-data:
```

**4. Deploy with Docker**
```bash
docker-compose up -d
```

---

### Option 3: Cloud Platform (Heroku, Railway, Render)

#### Heroku Deployment

**1. Install Heroku CLI**
```bash
npm install -g heroku
heroku login
```

**2. Create Heroku Apps**
```bash
# Backend
heroku create mythia-backend
heroku addons:create mongolab:sandbox -a mythia-backend

# Set environment variables
heroku config:set JWT_SECRET=your_secret -a mythia-backend
heroku config:set NODE_ENV=production -a mythia-backend

# Deploy
git push heroku main
```

**3. Frontend (Vercel/Netlify)**
- Connect GitHub repository
- Set build command: `npm run build`
- Set output directory: `dist`
- Add environment variables

---

## 🔒 Production Environment Variables

### Backend (.env)
```env
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/mythia

# Security
JWT_SECRET=your_super_secure_random_secret_key_here

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Frontend URL
CLIENT_URL=https://yourdomain.com

# CORS
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### Frontend (.env)
```env
VITE_API_URL=https://api.yourdomain.com/api
VITE_SOCKET_URL=https://api.yourdomain.com
```

---

## 🗄️ Database Setup

### MongoDB Atlas (Recommended)

1. **Create Cluster**
   - Go to mongodb.com/cloud/atlas
   - Create free cluster
   - Choose region closest to your users

2. **Configure Access**
   - Database Access → Add user
   - Network Access → Add IP (0.0.0.0/0 for production)

3. **Get Connection String**
   - Connect → Connect your application
   - Copy connection string
   - Replace password and database name

4. **Create Indexes**
```javascript
// Run in MongoDB shell
db.users.createIndex({ username: 1 }, { unique: true })
db.users.createIndex({ email: 1 }, { unique: true })
db.posts.createIndex({ author: 1, createdAt: -1 })
db.posts.createIndex({ tags: 1 })
db.notifications.createIndex({ recipient: 1, createdAt: -1 })
db.chats.createIndex({ participants: 1, lastMessageAt: -1 })
```

---

## 📦 Media Storage

### Cloudinary Setup

1. **Create Account**
   - Sign up at cloudinary.com
   - Get credentials from dashboard

2. **Configure Upload**
```javascript
// Already configured in backend
// Just add credentials to .env
```

3. **Alternative: AWS S3**
```bash
npm install aws-sdk multer-s3
```

---

## 🔍 Monitoring & Logging

### PM2 Monitoring
```bash
# View logs
pm2 logs mythia-backend

# Monitor resources
pm2 monit

# Setup PM2 monitoring dashboard
pm2 link <secret> <public>
```

### Error Tracking (Sentry)
```bash
npm install @sentry/node

# Add to server/index.js
const Sentry = require("@sentry/node");
Sentry.init({ dsn: "your-sentry-dsn" });
```

### Analytics
- Google Analytics for frontend
- Mixpanel for user events
- LogRocket for session replay

---

## 🚦 Performance Optimization

### Backend
- Enable compression
- Implement caching (Redis)
- Use CDN for static assets
- Database query optimization
- Connection pooling

### Frontend
- Code splitting
- Lazy loading
- Image optimization
- Service workers
- Gzip compression

---

## 🔐 Security Checklist

- [ ] HTTPS enabled (SSL certificate)
- [ ] Environment variables secured
- [ ] CORS properly configured
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention
- [ ] XSS protection
- [ ] CSRF tokens
- [ ] Helmet.js configured
- [ ] Regular security audits
- [ ] Database backups automated
- [ ] Secrets rotation policy

---

## 📊 Post-Deployment

### Testing
```bash
# Health check
curl https://api.yourdomain.com/api/health

# Load testing
npm install -g artillery
artillery quick --count 100 --num 10 https://api.yourdomain.com
```

### Monitoring
- Set up uptime monitoring (UptimeRobot, Pingdom)
- Configure alerts for downtime
- Monitor server resources
- Track error rates
- Monitor API response times

### Backup Strategy
```bash
# Automated MongoDB backups
mongodump --uri="mongodb+srv://..." --out=/backups/$(date +%Y%m%d)

# Setup cron job
0 2 * * * /path/to/backup-script.sh
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions
```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.HOST }}
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /var/www/mythia
            git pull
            npm install
            pm2 restart mythia-backend
```

---

## 📱 Mobile App (Future)

### React Native Setup
- Use same backend API
- Implement native push notifications
- Add biometric authentication
- Optimize for mobile performance

---

## 🆘 Troubleshooting

### Common Issues

**1. CORS Errors**
```javascript
// Add to server/index.js
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));
```

**2. Socket.io Connection Issues**
```javascript
// Check firewall rules
// Ensure WebSocket support in Nginx
```

**3. Database Connection Timeout**
```javascript
// Increase connection timeout
mongoose.connect(uri, {
  serverSelectionTimeoutMS: 5000
});
```

---

## 📞 Support

- Documentation: docs.mythia.com
- Community: discord.gg/mythia
- Email: support@mythia.com

---

**Ready to launch Mythia to the world! 🚀🌍✨**
