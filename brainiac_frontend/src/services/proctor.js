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

const beginQuiz = (userId, quizId, handleSuccess, handleError) => {
  axios
    .post('http://localhost:4008/api/proctor/begin', { userId, quizId }, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.error('Error starting quiz:', error);
    });
};

const getQuestion = (proctor, handleSuccess, handleError) => {
  axios
    .post('http://localhost:4008/api/proctor/question', { proctor }, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.error('Error fetching question:', error);
    });
};

const answerQuestion = (questionId, answerSubmitted, handleSuccess, handleError) => {
  axios
    .post('http://localhost:4008/api/proctor/answer', { questionId, answerSubmitted }, { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.error('Error submitting answer:', error);
    });
};

export { getTodaysQuiz, beginQuiz, getQuestion, answerQuestion };
