import axios from 'axios';

const USER_API_URL = `${process.env.REACT_APP_API_BASE}/api/user`;

const createUser = (userData, handleSuccess, handleError) => {
  axios
    .post(`${USER_API_URL}/`, userData)
    .then(response => {
      handleSuccess && handleSuccess(response?.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.log(error);
    });
};

export {
  createUser
};