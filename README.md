# One-to-One Real-Time Chat Application

A complete real-time chat application built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.io for one-to-one messaging.

## Features

- ✅ User Authentication (Register/Login with JWT)
- ✅ Real-time one-to-one messaging using Socket.io
- ✅ Online/Offline user status
- ✅ Typing indicators
- ✅ Message history persistence
- ✅ Responsive UI with React-Bootstrap
- ✅ Protected routes
- ✅ Auto-scroll to latest messages
- ✅ Timestamp display

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Socket.io** - Real-time communication
- **JWT** - Authentication
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI library
- **React-Bootstrap** - UI components
- **Socket.io-client** - Real-time client
- **Axios** - HTTP client
- **React Router** - Routing

## Project Structure

```
chatapplicationusingsocket/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── userController.js    # User operations
│   │   └── messageController.js # Message operations
│   ├── models/
│   │   ├── User.js              # User model
│   │   └── Message.js           # Message model
│   ├── middleware/
│   │   └── auth.js              # JWT authentication middleware
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   ├── userRoutes.js        # User endpoints
│   │   └── messageRoutes.js     # Message endpoints
│   ├── socket/
│   │   └── socketHandler.js     # Socket.io event handlers
│   ├── server.js                # Main server file
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UserList.js      # User list component
│   │   │   ├── ChatWindow.js    # Chat interface
│   │   │   └── MessageBubble.js # Individual message
│   │   ├── pages/
│   │   │   ├── Login.js         # Login page
│   │   │   ├── Register.js      # Register page
│   │   │   └── ChatPage.js      # Main chat page
│   │   ├── context/
│   │   │   ├── AuthContext.js   # Auth state management
│   │   │   └── SocketContext.js # Socket state management
│   │   ├── utils/
│   │   │   └── api.js           # API utility functions
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── .env.example
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```bash
cp .env.example .env
```

4. Update the `.env` file with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
CLIENT_URL=http://localhost:3000
```

5. Start the backend server:
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory:
```bash
cp .env.example .env
```

4. Update the `.env` file if needed:
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
```

5. Start the frontend development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Users
- `GET /api/users` - Get all users (protected)

### Messages
- `GET /api/messages/:userId` - Get chat history with a user (protected)

## Socket.io Events

### Client → Server
- `connect_user` - Confirm connection
- `join_private_room` - Join a private chat room
- `send_private_message` - Send a message
- `typing` - Emit typing indicator
- `stop_typing` - Stop typing indicator

### Server → Client
- `user_connected` - Connection confirmation
- `user_online` - User came online
- `user_offline` - User went offline
- `room_joined` - Room join confirmation
- `receive_private_message` - Receive a new message
- `typing` - Someone is typing
- `stop_typing` - Someone stopped typing

## One-to-One Chat Flow

1. **User Authentication**: User logs in and receives JWT token
2. **Socket Connection**: Client connects to Socket.io server with JWT token
3. **User Selection**: User selects another user from the list
4. **Room Joining**: Client emits `join_private_room` with the other user's ID
5. **Room Creation**: Server creates/joins a room with ID: `userId1_userId2` (sorted)
6. **Message Sending**: 
   - Client emits `send_private_message` with receiver ID and message
   - Server saves message to MongoDB
   - Server emits `receive_private_message` to all clients in the room
7. **Message Receiving**: Client listens for `receive_private_message` and updates UI
8. **Typing Indicator**: 
   - Client emits `typing` when user types
   - Server broadcasts to room
   - Client shows typing indicator

## Room ID Generation

Rooms are created using sorted user IDs to ensure consistency:
```javascript
const getRoomId = (userId1, userId2) => {
  const sortedIds = [userId1, userId2].sort();
  return `${sortedIds[0]}_${sortedIds[1]}`;
};
```

This ensures that User A chatting with User B uses the same room ID as User B chatting with User A.

## Security Features

- JWT token-based authentication
- Password hashing with bcryptjs
- Protected API routes
- Socket.io authentication middleware
- CORS configuration
- Input validation

## Best Practices Implemented

- ✅ Clean code structure with separation of concerns
- ✅ Error handling throughout the application
- ✅ Protected routes on frontend and backend
- ✅ Environment variables for configuration
- ✅ Code comments explaining logic
- ✅ Consistent naming conventions
- ✅ Responsive design

## Optional Enhancements (Future)

- [ ] User typing indicator (✅ Implemented)
- [ ] Last message preview in User List
- [ ] Notifications for new messages
- [ ] Auto-login (✅ Implemented)
- [ ] Avatar upload
- [ ] Message read receipts
- [ ] File/image sharing
- [ ] Emoji support
- [ ] Message search
- [ ] Group chats

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check the `MONGODB_URI` in `.env` file
- For MongoDB Atlas, update the connection string

### Socket.io Connection Issues
- Check CORS configuration in `server.js`
- Verify `CLIENT_URL` in backend `.env`
- Ensure JWT token is being sent correctly

### Frontend Not Connecting to Backend
- Verify `REACT_APP_API_URL` in frontend `.env`
- Check if backend server is running
- Check browser console for errors

## License

This project is open source and available under the MIT License.

## Author

Built with ❤️ using the MERN stack


