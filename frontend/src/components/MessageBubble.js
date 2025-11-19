/**
 * MessageBubble Component
 * Displays individual chat messages with sender info and timestamp
 */

import React from 'react';
import { Card } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

/**
 * Format timestamp to readable format
 * @param {string|Date} timestamp - Message timestamp
 * @returns {string} - Formatted time string
 */
const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;

  // If message is from today, show time only
  if (diff < 24 * 60 * 60 * 1000 && date.getDate() === now.getDate()) {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  // If message is from yesterday
  if (diff < 48 * 60 * 60 * 1000) {
    return `Yesterday ${date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    })}`;
  }

  // Otherwise show full date and time
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

/**
 * MessageBubble Component
 * @param {Object} props - Component props
 * @param {Object} props.message - Message object
 */
const MessageBubble = ({ message }) => {
  const { user: currentUser } = useAuth();
  const isOwnMessage = message.senderId._id === currentUser._id;

  return (
    <div
      className={`d-flex mb-3 ${isOwnMessage ? 'justify-content-end' : 'justify-content-start'}`}
    >
      <Card
        style={{
          maxWidth: '70%',
          backgroundColor: isOwnMessage ? '#0d6efd' : '#e9ecef',
          color: isOwnMessage ? 'white' : 'black',
          border: 'none',
        }}
      >
        <Card.Body className="p-2 pb-1">
          {!isOwnMessage && (
            <div
              className="fw-bold mb-1"
              style={{ fontSize: '0.85rem', opacity: 0.9 }}
            >
              {message.senderId.name}
            </div>
          )}
          <div className="mb-1" style={{ wordWrap: 'break-word' }}>
            {message.message}
          </div>
          <div
            className="text-end"
            style={{
              fontSize: '0.7rem',
              opacity: 0.7,
              marginTop: '4px',
            }}
          >
            {formatTime(message.timestamp)}
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};

export default MessageBubble;


