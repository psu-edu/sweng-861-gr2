import axios from 'axios';

const createUser = (userData, handleSuccess, handleError) => {
  axios
    .post(`http://localhost:4008/api/user/`, userData)
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

const loginUser = (userData, handleSuccess, handleError) => {
  axios
    .post(`http://localhost:4008/api/user/login`, userData, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

const logoutUser = (handleSuccess, handleError) => {
  axios
    .post(`http://localhost:4008/api/user/logout`, true, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

const getAllUsers = (handleSuccess, handleError) => {
  axios
    .get(`http://localhost:4008/api/user`, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

const addFriend = (data, handleSuccess, handleError) => {
  axios
    .post(`http://localhost:4008/api/user/add-friend`, data, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

const removeFriend = (data, handleSuccess, handleError) => {
  axios
    .post(`http://localhost:4008/api/user/remove-friend`, data, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

const updateUser = (userId, userData, handleSuccess, handleError) => {
  axios
    .patch(`http://localhost:4008/api/user/${userId}`, userData, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

const getFriendList = (handleSuccess, handleError) => {
  axios
    .post(`http://localhost:4008/api/user/friend-list`, {}, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

const getLeaderboard = (handleSuccess, handleError) => {
  axios
    .post(`http://localhost:4008/api/user/leaderboard`, {}, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

export {
  createUser,
  loginUser,
  logoutUser,
  getAllUsers,
  addFriend,
  removeFriend,
  updateUser,
  getFriendList,
  getLeaderboard
};
