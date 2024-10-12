// variable storage for quiz related tests
const validQuizContents = {
    date: '1970-01-01',
    category: 'TestQuiz',
    questions: [
        {
            type: "multiple",
            difficulty: "easy",
            category: "TestQuiz",
            question: "How many wheels does a car have?",
            answers: [
                'one',
                '2',
                'Four',
                '5'
            ],
            solution: '5'
        },
        {
            type: "boolean",
            difficulty: "medium",
            category: "TestQuiz",
            question: "Does a truck have 5 wheels?",
            answers: [
                'True',
                'False'
            ],
            solution: 'True'
        },
        {
            type: "multiple",
            difficulty: "hard",
            category: "TestQuiz",
            question: "How many wheels does a car have?",
            answers: [
                'one',
                '2',
                'Four',
                '5'
            ],
            solution: '5'
        },
        {
            type: "boolean",
            difficulty: "ai",
            category: "TestQuiz",
            question: "Does a truck have 5 wheels?",
            answers: [
                'True',
                'False'
            ],
            solution: 'True'
        }
    ]
};

module.exports = { validQuizContents: validQuizContents };