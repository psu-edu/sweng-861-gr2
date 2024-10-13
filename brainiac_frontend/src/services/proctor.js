import axios from 'axios';

const getTodaysQuiz = (handleSuccess, handleError) => {
  axios
    .get('http://localhost:4008/api/proctor/quiz', { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.error('Error fetching today\'s quiz:', error);
    });
};

const beginQuiz = (handleSuccess, handleError) => {
  axios
    .post('http://localhost:4008/api/proctor/quiz', {}, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.error('Error starting quiz:', error);
    });
};

const getQuestion = (handleSuccess, handleError) => {
  axios
    .post('http://localhost:4008/api/proctor/question', {}, { withCredentials: true })
    .then(response => {
      console.log(response)
      handleSuccess(response.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.error('Error fetching question:', error);
    });
};

const answerQuestion = (id, answer, handleSuccess, handleError) => {
  axios
    .post('http://localhost:4008/api/proctor/answer', { id, answer }, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.error('Error submitting answer:', error);
    });
};

export { getTodaysQuiz, beginQuiz, getQuestion, answerQuestion };
