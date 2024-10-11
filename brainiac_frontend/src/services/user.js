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

export {
  createUser
};