const express = require('express');
const router = express.Router();
const { sendFriendRequest, acceptFriendRequest, declineFriendRequest, getPendingRequests } = require('../components/friendController');

router.post('/request', sendFriendRequest);
router.post('/accept', acceptFriendRequest);
router.post('/decline', declineFriendRequest);
router.get('/pending/:userId', getPendingRequests);

module.exports = router;
