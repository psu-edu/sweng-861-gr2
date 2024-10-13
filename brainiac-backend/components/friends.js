require('dotenv').config();
const FriendRequest = require('../models/FriendRequest');
const User = require('../models/User');
const winston = require('winston');

// Setup logging
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  defaultMeta: { service: 'friend-request-service' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}

// Send a friend request
const sendFriendRequest = async (req, res) => {
    const { requesterId, recipientId } = req.body;
  
    try {
      const requester = await User.findById(requesterId);
      const recipient = await User.findById(recipientId);
  
      if (requester.friendsList.includes(recipientId)) {
        return res.status(400).json({ message: 'You are already friends' });
      }
  
      const existingRequest = await FriendRequest.findOne({ requester: requesterId, recipient: recipientId });
      if (existingRequest) {
        return res.status(400).json({ message: 'Friend request already sent' });
      }
  
      const friendRequest = new FriendRequest({ requester: requesterId, recipient: recipientId });
      await friendRequest.save();
      res.status(200).json({ message: 'Friend request sent' });
    } catch (error) {
      res.status(500).json({ message: 'Error sending friend request', error });
    }
  };
  
  // Accept a friend request
  const acceptFriendRequest = async (req, res) => {
    const { requestId } = req.body;
  
    try {
      const request = await FriendRequest.findById(requestId);
      if (!request) {
        return res.status(404).json({ message: 'Friend request not found' });
      }
  
      const requester = await User.findById(request.requester);
      const recipient = await User.findById(request.recipient);
  
      if (requester.friendsList.includes(request.recipient)) {
        return res.status(400).json({ message: 'You are already friends' });
      }
  
      request.status = 'accepted';
      await request.save();
  
      await User.findByIdAndUpdate(request.requester, { $push: { friendsList: request.recipient } });
      await User.findByIdAndUpdate(request.recipient, { $push: { friendsList: request.requester } });
  
      res.status(200).json({ message: 'Friend request accepted' });
    } catch (error) {
      res.status(500).json({ message: 'Error accepting friend request', error });
    }
  };

// Decline a friend request
const declineFriendRequest = async (req, res) => {
  const { requestId } = req.body;

  try {
    const request = await FriendRequest.findById(requestId);
    if (!request) {
      logger.warn(`Friend request not found: ${requestId}`);
      return res.status(404).json({ message: 'Friend request not found' });
    }

    request.status = 'declined';
    await request.save();
    logger.info(`Friend request declined: ${requestId}`);
    res.status(200).json({ message: 'Friend request declined' });
  } catch (error) {
    logger.error('Error declining friend request:', error.message);
    res.status(500).json({ message: 'Error declining friend request', error });
  }
};

// Get pending friend requests
const getPendingRequests = async (req, res) => {
  const { userId } = req.params;

  try {
    const requests = await FriendRequest.find({ recipient: userId, status: 'pending' }).populate('requester', 'username');
    logger.info(`Fetched pending requests for user: ${userId}`);
    res.status(200).json(requests);
  } catch (error) {
    logger.error('Error fetching pending requests:', error.message);
    res.status(500).json({ message: 'Error fetching pending requests', error });
  }
};

module.exports = {
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  getPendingRequests
};
