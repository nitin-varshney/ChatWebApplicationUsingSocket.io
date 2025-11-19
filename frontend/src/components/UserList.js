/**
 * UserList Component
 * Displays list of all users with online/offline status
 * Clicking a user opens a private chat with them
 */

import React, { useState, useEffect } from 'react';
import { ListGroup, Badge, Spinner, Alert } from 'react-bootstrap';
import { userAPI } from '../utils/api';
import { useSocket } from '../context/SocketContext';

/**
 * UserList Component
 * @param {Object} props - Component props
 * @param {string} props.selectedUserId - Currently selected user ID
 * @param {Function} props.onSelectUser - Callback when user is selected
 */
const UserList = ({ selectedUserId, onSelectUser }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { socket } = useSocket();
  const [onlineUsers, setOnlineUsers] = useState(new Set());

  /**
   * Fetch all users from API
   */
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await userAPI.getAllUsers();
        setUsers(response.data);
        setError(null);

        // Initialize online users set
        const onlineSet = new Set();
        response.data.forEach((user) => {
          if (user.online) {
            onlineSet.add(user._id);
          }
        });
        setOnlineUsers(onlineSet);
      } catch (err) {
        console.error('Error fetching users:', err);
        setError('Failed to load users');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  /**
   * Listen for user online/offline status updates from socket
   */
  useEffect(() => {
    if (socket) {
      const handleUserOnline = (data) => {
        setOnlineUsers((prev) => {
          const updated = new Set(prev);
          updated.add(data.userId);
          return updated;
        });

        // Update user in list
        setUsers((prev) =>
          prev.map((user) =>
            user._id === data.userId ? { ...user, online: true } : user
          )
        );
      };

      const handleUserOffline = (data) => {
        setOnlineUsers((prev) => {
          const updated = new Set(prev);
          updated.delete(data.userId);
          return updated;
        });

        // Update user in list
        setUsers((prev) =>
          prev.map((user) =>
            user._id === data.userId ? { ...user, online: false } : user
          )
        );
      };

      socket.on('user_online', handleUserOnline);
      socket.on('user_offline', handleUserOffline);

      return () => {
        socket.off('user_online', handleUserOnline);
        socket.off('user_offline', handleUserOffline);
      };
    }
  }, [socket]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center p-4">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" className="m-3">
        {error}
      </Alert>
    );
  }

  return (
    <div className="h-100 d-flex flex-column">
      <div className="p-3 border-bottom bg-light">
        <h5 className="mb-0">Users</h5>
      </div>
      <ListGroup variant="flush" className="flex-grow-1 overflow-auto">
        {users.length === 0 ? (
          <ListGroup.Item className="text-center text-muted p-4">
            No users found
          </ListGroup.Item>
        ) : (
          users.map((user) => {
            const isOnline = onlineUsers.has(user._id);
            const isSelected = selectedUserId === user._id;

            return (
              <ListGroup.Item
                key={user._id}
                action
                active={isSelected}
                onClick={() => onSelectUser(user)}
                className="d-flex justify-content-between align-items-center cursor-pointer"
                style={{
                  cursor: 'pointer',
                  backgroundColor: isSelected ? '#0d6efd' : 'transparent',
                  color: isSelected ? 'white' : 'inherit',
                }}
              >
                <div className="d-flex align-items-center">
                  <div
                    className="rounded-circle bg-secondary d-flex align-items-center justify-content-center me-2"
                    style={{
                      width: '40px',
                      height: '40px',
                      backgroundColor: isSelected ? 'rgba(255,255,255,0.3)' : '#6c757d',
                      color: isSelected ? 'white' : 'white',
                      fontSize: '16px',
                      fontWeight: 'bold',
                    }}
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="fw-bold">{user.name}</div>
                    <small className="text-muted">{user.email}</small>
                  </div>
                </div>
                <Badge
                  bg={isOnline ? 'success' : 'secondary'}
                  pill
                  style={{
                    backgroundColor: isSelected
                      ? isOnline
                        ? 'rgba(255,255,255,0.8)'
                        : 'rgba(255,255,255,0.5)'
                      : undefined,
                    color: isSelected ? '#0d6efd' : undefined,
                  }}
                >
                  {isOnline ? 'Online' : 'Offline'}
                </Badge>
              </ListGroup.Item>
            );
          })
        )}
      </ListGroup>
    </div>
  );
};

export default UserList;


