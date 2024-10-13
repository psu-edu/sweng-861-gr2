import axios from 'axios';

const getTodaysQuiz = async () => {
  try {
    const response = await axios.get('http://localhost:4008/api/proctor/quiz', { withCredentials: true });
    return response.data;
  } catch (error) {
    console.error('Error fetching today\'s quiz:', error);
    throw error;
  }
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