# One-to-One Socket Communication Flow

This document explains in detail how the one-to-one real-time chat communication works using Socket.io.

## Overview

The application uses Socket.io for real-time bidirectional communication between clients and the server. Each conversation between two users is managed through a "room" system, where messages are broadcast only to participants in that specific room.

## Architecture

```
Client 1 (User A)          Server (Socket.io)          Client 2 (User B)
     |                            |                            |
     |---- Connect (JWT) -------->|                            |
     |<--- Authenticated ---------|                            |
     |                            |                            |
     |---- Join Room (User B) --->|                            |
     |                            |---- Join Room (User A) --->|
     |                            |                            |
     |---- Send Message --------->|                            |
     |                            |---- Save to DB             |
     |                            |---- Broadcast to Room ---->|
     |<--- Receive Message -------|                            |
```

## Step-by-Step Flow

### 1. User Authentication & Socket Connection

**Client Side:**
```javascript
// User logs in and receives JWT token
const response = await authAPI.login({ email, password });
const token = response.data.token;

// Socket connection with JWT authentication
const socket = io('http://localhost:5000', {
  auth: { token: token }
});
```

**Server Side:**
```javascript
// Socket.io authentication middleware
io.use(async (socket, next) => {
  const token = socket.handshake.auth.token;
  const decoded = jwt.verify(token, JWT_SECRET);
  const user = await User.findById(decoded.id);
  socket.userId = user._id;
  socket.user = user;
  next();
});
```

**What Happens:**
- Client sends JWT token during socket handshake
- Server verifies token and attaches user info to socket
- Connection is established and user is marked as online

### 2. User Selection & Room Joining

**Client Side:**
```javascript
// User selects another user to chat with
const selectedUser = { _id: 'userB_id', name: 'User B' };

// Join private room
socket.emit('join_private_room', selectedUser._id);
```

**Server Side:**
```javascript
socket.on('join_private_room', (otherUserId) => {
  const roomId = getRoomId(socket.userId, otherUserId);
  socket.join(roomId);
  socket.emit('room_joined', { roomId, otherUserId });
});
```

**Room ID Generation:**
```javascript
// Room ID is created by sorting user IDs
// This ensures User A chatting with User B uses the same room
// as User B chatting with User A
const getRoomId = (userId1, userId2) => {
  const sortedIds = [userId1, userId2].sort();
  return `${sortedIds[0]}_${sortedIds[1]}`;
};

// Example:
// User A (id: "abc123") chatting with User B (id: "xyz789")
// Room ID: "abc123_xyz789"
// User B chatting with User A uses the same room ID
```

**What Happens:**
- Client emits `join_private_room` with the other user's ID
- Server generates a consistent room ID
- Socket joins that room
- Both users can now send/receive messages in this room

### 3. Sending a Message

**Client Side (User A):**
```javascript
// User types and sends a message
socket.emit('send_private_message', {
  receiverId: 'userB_id',
  message: 'Hello, how are you?'
});
```

**Server Side:**
```javascript
socket.on('send_private_message', async (data) => {
  const { receiverId, message } = data;
  const senderId = socket.userId;
  
  // Save message to MongoDB
  const savedMessage = await Message.create({
    senderId,
    receiverId,
    message,
    timestamp: new Date()
  });
  
  // Populate sender and receiver data
  await savedMessage.populate('senderId', 'name email avatar');
  await savedMessage.populate('receiverId', 'name email avatar');
  
  // Get room ID
  const roomId = getRoomId(senderId, receiverId);
  
  // Broadcast to all clients in the room (both sender and receiver)
  io.to(roomId).emit('receive_private_message', {
    _id: savedMessage._id,
    senderId: savedMessage.senderId,
    receiverId: savedMessage.receiverId,
    message: savedMessage.message,
    timestamp: savedMessage.timestamp,
    sender: { /* sender details */ },
    receiver: { /* receiver details */ }
  });
});
```

**Client Side (Both Users):**
```javascript
// Listen for new messages
socket.on('receive_private_message', (messageData) => {
  // Check if message is for current chat
  if (messageData.senderId._id === selectedUser._id || 
      messageData.receiverId._id === selectedUser._id) {
    // Add message to UI
    setMessages(prev => [...prev, messageData]);
  }
});
```

**What Happens:**
1. User A sends message via socket
2. Server receives message
3. Server saves message to MongoDB
4. Server broadcasts message to all sockets in the room
5. Both User A and User B receive the message
6. UI updates in real-time

### 4. Typing Indicator

**Client Side (User A starts typing):**
```javascript
// Emit typing indicator when user types
socket.emit('typing', { receiverId: 'userB_id' });

// Auto-stop typing after 3 seconds of inactivity
setTimeout(() => {
  socket.emit('stop_typing', { receiverId: 'userB_id' });
}, 3000);
```

**Server Side:**
```javascript
socket.on('typing', (data) => {
  const { receiverId } = data;
  const roomId = getRoomId(socket.userId, receiverId);
  
  // Broadcast to all clients in room except sender
  socket.to(roomId).emit('typing', {
    userId: socket.userId,
    userName: socket.user.name,
    receiverId
  });
});

socket.on('stop_typing', (data) => {
  const { receiverId } = data;
  const roomId = getRoomId(socket.userId, receiverId);
  
  socket.to(roomId).emit('stop_typing', {
    userId: socket.userId,
    receiverId
  });
});
```

**Client Side (User B sees typing indicator):**
```javascript
socket.on('typing', (data) => {
  // Only show if it's not from current user
  if (data.userId !== currentUser._id) {
    const roomId = getRoomId(currentUser._id, data.userId);
    setTypingUsers(prev => ({
      ...prev,
      [roomId]: { userId: data.userId, userName: data.userName }
    }));
  }
});
```

**What Happens:**
1. User A types in input field
2. Client emits `typing` event
3. Server broadcasts to room (excluding sender)
4. User B sees "User A is typing..." indicator
5. After 3 seconds of inactivity, `stop_typing` is emitted
6. Indicator disappears

### 5. Online/Offline Status

**Server Side (User connects):**
```javascript
io.on('connection', (socket) => {
  const userId = socket.userId;
  
  // Mark user as online
  await User.findByIdAndUpdate(userId, { online: true });
  
  // Broadcast to all clients
  io.emit('user_online', { userId, online: true });
});
```

**Server Side (User disconnects):**
```javascript
socket.on('disconnect', () => {
  const userId = socket.userId;
  
  // Mark user as offline
  await User.findByIdAndUpdate(userId, { online: false });
  
  // Broadcast to all clients
  io.emit('user_offline', { userId, online: false });
});
```

**Client Side:**
```javascript
// Listen for online/offline updates
socket.on('user_online', (data) => {
  setOnlineUsers(prev => {
    const updated = new Set(prev);
    updated.add(data.userId);
    return updated;
  });
});

socket.on('user_offline', (data) => {
  setOnlineUsers(prev => {
    const updated = new Set(prev);
    updated.delete(data.userId);
    return updated;
  });
});
```

## Key Concepts

### Rooms

Socket.io rooms allow you to group sockets together. Messages sent to a room are received by all sockets in that room.

**Benefits:**
- Efficient message delivery
- Easy to manage multiple conversations
- Scalable architecture

### Room ID Consistency

The room ID is generated by sorting user IDs:
```javascript
// Always produces: "abc123_xyz789"
// Regardless of which user initiates
getRoomId("abc123", "xyz789") === getRoomId("xyz789", "abc123")
```

This ensures:
- Same room for both users
- No duplicate rooms
- Consistent message delivery

### Message Persistence

All messages are saved to MongoDB before broadcasting:
1. Message is saved to database
2. Message is broadcast to room
3. If client reconnects, messages can be fetched from database

### Authentication

Socket.io connections are authenticated using JWT:
- Token sent during handshake
- Server verifies token before allowing connection
- User info attached to socket for use in handlers

## Event Summary

### Client → Server Events

| Event | Description | Data |
|-------|-------------|------|
| `connect_user` | Confirm connection | - |
| `join_private_room` | Join chat room | `otherUserId` |
| `send_private_message` | Send message | `{ receiverId, message }` |
| `typing` | User is typing | `{ receiverId }` |
| `stop_typing` | User stopped typing | `{ receiverId }` |

### Server → Client Events

| Event | Description | Data |
|-------|-------------|------|
| `user_connected` | Connection confirmed | `{ userId, message }` |
| `user_online` | User came online | `{ userId, online: true }` |
| `user_offline` | User went offline | `{ userId, online: false }` |
| `room_joined` | Room join confirmed | `{ roomId, otherUserId }` |
| `receive_private_message` | New message received | `{ message data }` |
| `typing` | Someone is typing | `{ userId, userName, receiverId }` |
| `stop_typing` | Someone stopped typing | `{ userId, receiverId }` |
| `error` | Error occurred | `{ message }` |

## Best Practices Implemented

1. **Room-based Communication**: Messages only sent to relevant users
2. **Message Persistence**: All messages saved to database
3. **Authentication**: JWT-based socket authentication
4. **Error Handling**: Try-catch blocks and error events
5. **Cleanup**: Proper socket disconnection handling
6. **Scalability**: Room system allows horizontal scaling
7. **Consistency**: Sorted room IDs ensure consistency

## Troubleshooting

### Messages not appearing
- Check if both users joined the same room
- Verify room ID generation logic
- Check socket connection status

### Typing indicator not working
- Verify `typing` event is being emitted
- Check room ID matches between users
- Ensure socket is connected

### Online status not updating
- Check `user_online`/`user_offline` events
- Verify database updates
- Check socket disconnect handling

## Conclusion

This architecture provides a robust, scalable solution for one-to-one real-time chat. The room-based system ensures efficient message delivery while maintaining message persistence and user status tracking.


