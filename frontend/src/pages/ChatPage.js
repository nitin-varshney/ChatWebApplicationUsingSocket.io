/**
 * ChatPage Component
 * Main chat interface with user list and chat window
 */

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Navbar, Nav, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SocketProvider } from '../context/SocketContext';
import UserList from '../components/UserList';
import ChatWindow from '../components/ChatWindow';

/**
 * ChatPage Content Component
 * Separated to use SocketProvider context
 */
const ChatPageContent = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  /**
   * Handle user selection from user list
   */
  const handleSelectUser = (user) => {
    setSelectedUser(user);
  };

  /**
   * Handle logout
   */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  return (
    <div className="h-100 d-flex flex-column">
      {/* Navigation Bar */}
      <Navbar bg="primary" variant="dark" className="flex-shrink-0">
        <Container fluid>
          <Navbar.Brand>Chat Application</Navbar.Brand>
          <Nav className="ms-auto">
            <Navbar.Text className="me-3">
              Welcome, <strong>{user.name}</strong>
            </Navbar.Text>
            <Button variant="outline-light" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </Nav>
        </Container>
      </Navbar>

      {/* Main Chat Area */}
      <Container fluid className="flex-grow-1 p-0" style={{ height: 'calc(100vh - 56px)' }}>
        <Row className="h-100 g-0">
          {/* Left Sidebar - User List */}
          <Col md={4} lg={3} className="border-end bg-white">
            <UserList
              selectedUserId={selectedUser?._id}
              onSelectUser={handleSelectUser}
            />
          </Col>

          {/* Right Side - Chat Window */}
          <Col md={8} lg={9}>
            <ChatWindow selectedUser={selectedUser} />
          </Col>
        </Row>
      </Container>
    </div>
  );
};

/**
 * ChatPage Component
 * Wraps content with SocketProvider
 */
const ChatPage = () => {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  /**
   * Redirect to login if not authenticated
   */
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, loading, navigate]);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <SocketProvider>
      <ChatPageContent />
    </SocketProvider>
  );
};

export default ChatPage;


