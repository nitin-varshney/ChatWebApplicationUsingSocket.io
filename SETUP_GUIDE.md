# Step-by-Step Setup Guide

This guide will walk you through setting up and running the One-to-One Real-Time Chat Application.

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v14 or higher)
   - Download from [nodejs.org](https://nodejs.org/)
   - Verify installation: `node --version`

2. **MongoDB**
   - Option 1: Local MongoDB installation
     - Download from [mongodb.com](https://www.mongodb.com/try/download/community)
     - Follow installation instructions for your OS
   - Option 2: MongoDB Atlas (Cloud)
     - Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
     - Create a free cluster
     - Get your connection string

3. **Code Editor** (VS Code recommended)

4. **Terminal/Command Prompt**

## Step 1: Clone or Download the Project

If you have the project files, navigate to the project directory:
```bash
cd chatapplicationusingsocket
```

## Step 2: Backend Setup

### 2.1 Navigate to Backend Directory
```bash
cd backend
```

### 2.2 Install Dependencies
```bash
npm install
```

This will install all required packages:
- express
- mongoose
- socket.io
- jsonwebtoken
- bcryptjs
- cors
- dotenv

### 2.3 Configure Environment Variables

Create a `.env` file in the `backend` directory:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Mac/Linux:**
```bash
cp .env.example .env
```

**Or manually create `.env` file with:**
```env
MONGODB_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
PORT=5000
CLIENT_URL=http://localhost:3000
```

**For MongoDB Atlas:**
Replace `MONGODB_URI` with your Atlas connection string:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/chatapp?retryWrites=true&w=majority
```

**Important:** Change `JWT_SECRET` to a random secure string in production!

### 2.4 Start MongoDB (if using local installation)

**Windows:**
```bash
# MongoDB should start automatically as a service
# Or start manually:
net start MongoDB
```

**Mac:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

### 2.5 Start Backend Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

You should see:
```
MongoDB Connected: localhost:27017
Server running on port 5000
Socket.io server initialized
```

✅ Backend is now running on `http://localhost:5000`

## Step 3: Frontend Setup

Open a **new terminal window** (keep backend running).

### 3.1 Navigate to Frontend Directory
```bash
cd frontend
```

### 3.2 Install Dependencies
```bash
npm install
```

This will install:
- react
- react-dom
- react-router-dom
- react-bootstrap
- bootstrap
- socket.io-client
- axios
- react-scripts

### 3.3 Configure Environment Variables

Create a `.env` file in the `frontend` directory:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Mac/Linux:**
```bash
cp .env.example .env
```

**Or manually create `.env` file with:**
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 3.4 Start Frontend Development Server
```bash
npm start
```

The React app will automatically open in your browser at `http://localhost:3000`

✅ Frontend is now running!

## Step 4: Test the Application

### 4.1 Register a New User

1. You should see the Login page
2. Click "Register here" or navigate to `/register`
3. Fill in the registration form:
   - Name: Your name
   - Email: your.email@example.com
   - Password: (minimum 6 characters)
   - Confirm Password: (same as password)
4. Click "Register"

### 4.2 Login

1. After registration, you'll be automatically logged in
2. Or login with your credentials on the Login page

### 4.3 Start Chatting

1. You'll see the Chat Page with a list of users
2. **Important:** You need at least 2 users to test chatting
3. Open the app in **two different browsers** (or incognito window):
   - Browser 1: Login as User 1
   - Browser 2: Login as User 2
4. In Browser 1, click on User 2 from the list
5. Type a message and click "Send"
6. The message should appear in Browser 2 in real-time!

## Step 5: Verify Features

Test the following features:

- ✅ **Real-time Messaging**: Send messages between two users
- ✅ **Online Status**: See online/offline status of users
- ✅ **Typing Indicator**: Type in one browser, see "typing..." in the other
- ✅ **Message History**: Refresh page, messages should persist
- ✅ **Auto-scroll**: New messages automatically scroll into view
- ✅ **Timestamps**: Messages show when they were sent

## Common Issues and Solutions

### Issue: "Cannot connect to MongoDB"

**Solution:**
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env` file
- For MongoDB Atlas, check your IP whitelist and credentials

### Issue: "Socket connection failed"

**Solution:**
- Ensure backend is running on port 5000
- Check `CLIENT_URL` in backend `.env` matches frontend URL
- Check browser console for CORS errors

### Issue: "npm install fails"

**Solution:**
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again

### Issue: "Port already in use"

**Solution:**
- Backend: Change `PORT` in backend `.env`
- Frontend: React will ask to use a different port automatically

### Issue: "JWT token errors"

**Solution:**
- Ensure `JWT_SECRET` is set in backend `.env`
- Clear browser localStorage and login again

## Development Tips

1. **Keep both terminals open**: Backend and Frontend need to run simultaneously
2. **Check console logs**: Both backend terminal and browser console show useful debug info
3. **Hot Reload**: Frontend auto-reloads on code changes
4. **Backend Restart**: If you change backend code, restart the server

## Production Deployment

For production deployment:

1. **Backend:**
   - Set `NODE_ENV=production`
   - Use a secure `JWT_SECRET`
   - Configure proper CORS origins
   - Use environment variables for all sensitive data

2. **Frontend:**
   - Build the app: `npm run build`
   - Serve the `build` folder with a web server
   - Update API URLs in `.env` for production

3. **MongoDB:**
   - Use MongoDB Atlas or a managed MongoDB service
   - Enable authentication
   - Configure proper security settings

## Next Steps

- Customize the UI with your own styling
- Add more features (file uploads, emojis, etc.)
- Deploy to a cloud platform (Heroku, AWS, etc.)
- Add unit tests
- Implement message read receipts

## Support

If you encounter any issues:
1. Check the error messages in console/terminal
2. Verify all environment variables are set correctly
3. Ensure all dependencies are installed
4. Check MongoDB connection

Happy Chatting! 🎉


