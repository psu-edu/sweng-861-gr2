import axios from 'axios';

const sendFriendRequest = (data, handleSuccess, handleError) => {
  axios
    .post(`http://localhost:4008/api/friends/request`, data, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

const acceptFriendRequest = (data, handleSuccess, handleError) => {
  axios
    .post(`http://localhost:4008/api/friends/accept`, data, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

const declineFriendRequest = (data, handleSuccess, handleError) => {
  axios
    .post(`http://localhost:4008/api/friends/decline`, data, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

const getPendingRequests = (userId, handleSuccess, handleError) => {
  axios
    .get(`http://localhost:4008/api/friends/pending/${userId}`, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

export {
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  getPendingRequests
};
