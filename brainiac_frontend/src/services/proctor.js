import axios from 'axios';

const getTodaysQuiz = (handleSuccess, handleError) => {
  axios
    .get('http://localhost:4008/api/proctor/quiz/today', { withCredentials: true })
    .then(response => {
      handleSuccess && handleSuccess(response.data);
    })
    .catch(error => {
      handleError ? handleError(error) : console.error('Error fetching today\'s quiz:', error);
    });
};

const getQuestion = async (proctor) => {
  try {
    const response = await axios.post(`http://localhost:4008/api/proctor/question`, { proctor });
    return response.data;
  } catch (error) {
    console.error('Error fetching question:', error);
    throw error;
  }
};

const answerQuestion = async (proctor, questionId, answerSubmitted) => {
  try {
    const response = await axios.post(`http://localhost:4008/api/proctor/answer`, {
      proctor,
      questionId,
      answerSubmitted
    });
    return response.data;
  } catch (error) {
    console.error('Error submitting answer:', error);
    throw error;
  }
};

export { getTodaysQuiz, getQuestion, answerQuestion };