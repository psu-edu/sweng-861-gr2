const express = require('express');
const router = express.Router();
const { sendFriendRequest } = require('../controllers/friendController');

router.post('/request', sendFriendRequest);

module.exports = router;