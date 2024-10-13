# sweng-861-gr2

SWENG 861 - Group 2 Project

# Backend Setup

1.  Create the .env file here: ./brainiac-backend/.env\
    Contents should be as follows:
    ```javascript
    MONGO_DB = "your mongodb atlas connection string";
    NODE_ENV = "development | production";
    SECRET_KEY = "your secret phrase used for session handling";
    NEWS_API_KEY = "key obtained from the news api website";
    GOOGLE_API_KEY = "your google gemini generative ai key, steps to obtain one are below";
    PORT = 4008;
    // for testing locally:
    FRONTEND_URL = "http://localhost:3000";
    ```
2.  Go here and register obtain news api key and add it to your .env file: \
   https://newsapi.org/
3. STEPS TO OBTAIN GOOGLE GEMINI API KEY:
   1. Go to https://console.cloud.google.com
   2. Sign in, and create a new project. (Projects should be seen in top left drop down)
   3. Under Quick Acess, select APIs & Services
   4. Click Enable APIs and Services at the top
   5. Search for "Gemini API" and click on result.
   6. Enable the API.
   7. Return to the APIs and Services Page
   8. Select "Credentials" on the left
   9. Click "Create Credentials" on the top.
   10. Select API KEY. This will generate an API Key for Gemini.
   11. Put API key in your .env file
4. You may need to open up the port 4008 on your VM for the frontend to connect to your backend server.
   1. With the vagrant box running, open the VirtualBox Manager Application on windows.
   2. find the running server and open the settings menu.
   3. Go to the network section.
   4. Expand the Advanced dropdown.
   5. Click the port forwarding button.
   6. In the Port Forwarding Rules window add a new rule
      1. Set Host Port to 4008
      2. Set Guest Port to 4008
      3. Press OK
   7. Press OK in the settings window
5. You are now ready to run the backend server.
6. From the brainiac-backend directory run npm install
7. From the brainiac-backend directory run npm start to start the backend server.

# Backend API Documentation
API Endpoint descriptions

**API Endpoints:**
- [User Functions](#user)
  - [Get All Users](#get-all-users)
  - [Get Specific User](#get-user)
  - [Create User](#create-user)
  - [Log in](#log-in)
  - [Log out](#log-out)
  - [Add Friend](#add-friend)
  - [Remove Friend](#remove-friend)
  - [Delete User](#delete-user)
  - [Update User](#update-user)
  - [Get Friend List](#friend-list)
  - [Generate Leaderboard](#generate-leaderboard)
- [Quiz Proctoring](#proctor)
  - [Begin Quiz](#begin-quiz)
  - [Request Question](#request-question)
  - [Answer Question](#answer-question)
- [Content Management](#content)
  - [Get All Quizzes](#get-all-quizzes)
  - [Get Quiz by ID](#get-quiz)
  - [Create Custom Quiz](#create-quiz)
  - [Create a New Auto-generated Quiz](#generate-quiz)
  - [Generate AI Quiz Question](#generate-quiz-from-headlines)
  - [Update an Existing Quiz](#update-quiz)

<!-- headings -->

<a id="user"></a>

## User Function Endpoints

<a id="get-all-users"></a>

### Get All Users

Description: This endpoint returns a list of all usernames and their database ids.

Sample Request:

```javascript
axios.get('/api/user/');
```

Sample Response Body:

```json
[
    {
        "_id": "6709f4ff4cb10a009458b30d",
        "username": "Chris2"
    },
    {
        "_id": "6709f38d4ddbebc4e7f66b6c",
        "username": "Chris1"
    }
]
```

<a id="get-user"></a>

### Get Specific User

Description: This endpoint returns username and id for a single user based on a given id.

Sample Request:

```javascript
axios.get('/api/user/6709f4ff4cb10a009458b30d');
```

Sample Response Body:

```json
{
    "_id": "6709f4ff4cb10a009458b30d",
    "username": "Chris2"
}
```

<a id="create-user"></a>

### Create User

Description: This endpoint allows for creation of a new user.

Caveats:
 - username must not already be taken.
 - password is hashed in the database and will be returned hashed

Sample Request:

```javascript
axios.post('/api/user/').send({
   username: 'someUsername',
   password: 'somePassword',
   name: 'someNickname'
});
```

Sample Response Body:

```json
{
   "_id": "6709f4ff4cb10a009458b30d",
   "username": "someUsername",
   "password": "$2b$10$H/Y2ILZB3PlVFcdq/T9o8.kBE5JqDtt6WKcy67p5Lmh2/JFp5jt/O",
   "name": "someNickname",
   "userType": "regular",
   "friendsList": [ "6709f4ff4cb10a009458b30d", "6709f4ff4cb10a009458b30d" ],
   "createdAt": "Date",
   "updatedAt": "Date"
}
```

<a id="log-in"></a>

### Log In

Description: This endpoint allows for a user to log in with valid credentials. When they succeed, a valid user session is created for them, so they gain access to many other api endpoints.

Caveats:
 - Must pass valid username and password

Sample Request:

```javascript
axios.post('/api/user/login').send({
   username: 'someUsername',
   password: 'somePassword',
});
```

Sample Response Body:

```json
{
   "name": "someNickname",
   "username": "someUsername",
   "_id": "user id string",
   "message": "Logged in someUsername"
}
```

<a id="log-out"></a>

### Log Out

Description: This endpoint allows for a user with a currently active session to log out. The session will be deactivated.

Caveats:
 - Must be logged in

Sample Request:

```javascript
axios.post('/api/user/logout').send();
```

Sample Response Body:

```json
{
   "message": "someUsername logged out successfully"
}
```

<a id="add-friend"></a>

### Add Friend

Description: This endpoint allows for a logged in user to add another user as a friend on their account. Or allows an admin to add a friend to another user's account.

Caveats:
 - Must be logged in as user or as an admin
 - Both user and friend must match a valid username
 - user and friend must be different

Sample Request:

```javascript
axios.post('/api/user/add-friend').send({
   user: 'someUsername',
   friend: 'someOtherUsername',
});
```

Sample Response Body:

```json
{
   "message": "Friend added successfully for both users!",
   "userA_friendsList": "updatedUserA.friendsList (list of user _ids)",
   "userB_friendsList": "updatedUserB.friendsList (list of user _ids)",
}
```

<a id="remove-friend"></a>

### Remove Friend

Description: This endpoint allows for a logged in user to remove another user from their friend list. Or allows an admin to remove a friend from another user's account.

Caveats:
 - Must be logged in as user or as an admin
 - Both user and friend must match a valid username
 - user and friend must be different

Sample Request:

```javascript
axios.post('/api/user/remove-friend').send({
   user: 'someUsername',
   friend: 'someOtherUsername',
});
```

Sample Response Body:

```json
{
   "message": "Friend deleted successfully from both users!",
   "userA_friendsList": "updatedUserA.friendsList (list of user _ids)",
   "userB_friendsList": "updatedUserB.friendsList (list of user _ids)",
}
```

<a id="delete-user"></a>

### Delete User

Description: This endpoint allows for a logged in user to delete their own account from the site, or allows an admin to delete another user.

Caveats:
 - Must be logged in as user or admin

Sample Request:

```javascript
axios.delete('/api/user/6709f4ff4cb10a009458b30d');
```

Sample Response Body:

```json
{
   "message": "User removed successfully"
}
```

<a id="update-user"></a>

### Update User

Description: This endpoint allows for a logged in user to update their account, or allows for an admin to update another user's account.

Caveats:
 - new username must not already be taken.
 - password is hashed in the database and will be returned hashed

Sample Request:

```javascript
axios.patch('/api/user/6709f4ff4cb10a009458b30d').send({
   username: 'someUsername',
   password: 'somePassword',
   name: 'someNickname'
});
```

Sample Response Body:

```json
{
   "_id": "6709f4ff4cb10a009458b30d",
   "username": "someUsername",
   "password": "$2b$10$H/Y2ILZB3PlVFcdq/T9o8.kBE5JqDtt6WKcy67p5Lmh2/JFp5jt/O",
   "name": "someNickname",
   "userType": "regular",
   "friendsList": [ "6709f4ff4cb10a009458b30d", "6709f4ff4cb10a009458b30d" ],
   "createdAt": "Date",
   "updatedAt": "Date"
}
```

<a id="friend-list"></a>

### Get Friend List

Description: This endpoint returns the currently logged in user's friend list.

Caveats:

 - You must be logged in to use this endpoint

Sample Request:

```javascript
axios.post('/api/user/friend-list');
```

Sample Response Body:

```json
{
   "friendList": [
      { 
         "user": "username"
      },
      { 
         "user": "username2"
      },
      ...
   ]
}
```

<a id="generate-leaderboard"></a>

### Generate Leaderboard

Description: This endpoint generates a leaderboard base on the currently logged in user's friend list.

Caveats:

 - You must be logged in to use this endpoint
 - Matching scores receive the same rank
 - Response will be sorted in order from highest score to lowest score
 - If a user in the users friend group has not taken the quiz yet, their score will be returned as -1, and their rank will be last

Sample Request:

```javascript
axios.post('/api/user/leaderboard');
```

Sample Response Body:

```json
{
   "leaderboard": [
      { 
         "user": "username",
         "score": 1425300,
         "rank": 1
      },
      { 
         "user": "username2",
         "score": 857000,
         "rank": 2
      },
      ...
   ]
}
```

<a id="proctor"></a>

## Quiz Proctoring Endpoints

<a id="begin-quiz"></a>

### Begin Quiz

Description: This endpoint prompts the backend that a user wants to start taking today's trivia quiz. If currently logged in the user has already taken today's quiz, an error code of 429 "Too Many Requests". If the user is logged in and has not taken today's quiz, the server will respond with some information about the quiz. The user has now started the quiz, and may request questions, and submit answers in order using the next 2 endpoints until all questions are answered.

Caveats:

- You must be logged in to use this endpoint.

Sample Request:

```javascript
axios.post("/api/proctor/quiz");
```

Sample Response Body:

```json
{
   "proctor": {
      "currentQuestion": 0,
      "currentScore": 0,
      "state": "In Progress | Complete"
   },
   "quiz": {
      "_id": "{quiz id number}",
      "date": "2024/10/08",
      "category": "Entertainment: Comics",
      "numQues": 6
   }
}
```

<a id="request-question"></a>

### Request Question

Description: This endpoint allows the frontend to request the next question from the backend server.

Caveats:

- You must be logged in to use this endpoint.
- The frontend must have initiated a quiz attempt using the Begin Quiz endpoint before calling this endpoint.
- This endpoint will start a timer, that will be used to score the user. If the user takes longer than 60 seconds to submit an answer, they will get 0 points, even if the answer is correct.
- If this endpoint is activated again before an answer is recieved, it will respond with the same data again.

Sample Request:

```javascript
axios.post("/api/proctor/question");
```

Sample Response Body:

```json
{ 
   "proctor": {
      "currentQuestion": 0,
      "currentScore": 0,
      "state": "In Progress | Complete"
   },
   "question": {
      "_id": "{question id number}",
      "questionNum":1,
      "type": "multiple",
      "difficulty": "medium",
      "category": "Entertainment: Comics",
      "question": "What's the race of Invincible's father?",
      "answers": [Array of strings]
   }
}
```

<a id="answer-question"></a>

### Answer Question

Description: This endpoint allows the frontend to send an answer to the backend server. The backend server will respond with values indicating if the answer was correct, how many questions remain, and how many points the user has earned in the quiz so far.

Caveats:

- You must be logged in to use this endpoint.
- The frontend must have initiated a question attempt by calling the Request Question endpoint before calling this endpoint.
- This endpoint will stop the timer, and use the answer, and the time taken to assign the user a score. If this endpoint is activated again before another question is sent, it will respond again with the same data.
- When 0 questions remain, the quiz attempt is finished, and the score returned by this function is the user's final score, which is also stored in the database by the backend server.

Sample Request:

```javascript
axios.post("/api/proctor/answer", {
  id: "{question id number}",
  answer: "String matching selected answer option",
});
```

Sample Response Body:

```json
{  
   "proctor": {
      "currentQuestion": 0,
      "currentScore": 0,
      "state": "In Progress | Complete"
   },
   "answer": {
      "correct": true,
      "questionsRemaining": 5,
      "currentScore": 100
   }
}
```

<a id="content"></a>

## Content Management Endpoints

<a id="get-all-quizzes"></a>

### Get All Quizzes

Description: Returns questions, answers, and answer keys for all quizzes in the database.

Caveats:

- You must be logged in as an administrator to use this endpoint.

Sample Request:

```javascript
axios.post("/api/content/quizzes");
```

Sample Response Body:

```json
{ "quizzes":
   [
      {
         "_id": "{quiz id number}",
         "date": "2024/10/08",
         "category": "Entertainment: Comics",
         "questions":[
            {
               "type": "multiple",
               "difficulty": "hard",
               "category": "Entertainment: Comics",
               "question": "What's the race of Invincible's father?",
               "answers": [Array of strings],
               "solution": "Viltrumite",
            },
            { ... },
            ...
         ]
      },
      { ... },
      ...
   ]
}
```

<a id="get-quiz"></a>

### Get Quiz by ID

Description: Returns questions, answers, and answer keys for the quiz with the matching ID.

Caveats:

- You must be logged in as an administrator to use this endpoint.

Sample Request:

```javascript
axios.post("/api/content/quiz/{quiz _id number}");
```

Sample Response Body:

```json
{ "quiz":
   {
      "_id": "{quiz id number}",
      "date": "2024/10/08",
      "category": "Entertainment: Comics",
      "questions":[
         {
            "type": "multiple",
            "difficulty": "easy",
            "category": "Entertainment: Comics",
            "question": "What's the race of Invincible's father?",
            "answers": [Array of strings],
            "solution": "Viltrumite",
         },
         { ... },
         ...
      ]
   }
}
```

<a id="create-quiz"></a>

### Create Custom Quiz

Description: Creates a new quiz with custom contents. Returns id, questions, answers, and answer keys.

Caveats:

- You can use the npm package open-triva-db to get a list of categories.
- You must be logged in as an administrator to use this endpoint.

Sample Request:

```javascript
axios.post('/api/content/quiz', {
   {
      date: '2024/10/08',
      category: 'Entertainment: Comics',
      questions:[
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
         { ... },
         ...
      ]
   }
})
```

Sample Response Body:

```json
{ "quiz":
   {
      "date": "2024/10/08",
      "category": "Entertainment: Comics",
      "questions":[
         {
            "type": "boolean",
            "difficulty": "medium",
            "category": "TestQuiz",
            "question": "Does a truck have 5 wheels?",
            "answers": [
                "True",
                "False"
            ],
            "solution": "True"
         },
         { ... },
         ...
      ]
   }
}
```

<a id="generate-quiz"></a>

### Create a New Auto-generated Quiz

Description: Uses internal logic to generate a new quiz with random questions from open trivia database. Returns id, questions, answers, and answer keys.

Caveats:

- You can use the npm package open-triva-db to get a list of categories.
- You must be logged in as an administrator to use this endpoint.

Sample Request:

```javascript
axios.post("/api/content/quiz/generate", {
  date: "2024/10/08",
  category: "Entertainment: Comics",
  numQues: 6,
});
```

Sample Response Body:

```json
{ "quiz":
   {
      "_id": "{quiz id number}",
      "date": "2024/10/08",
      "category": "Entertainment: Comics",
      "questions":[
         {
            "type": "multiple",
            "difficulty": "hard",
            "category": "Entertainment: Comics",
            "question": "What's the race of Invincible's father?",
            "answers": [Array of strings],
            "solution": "Viltrumite",
         },
         { ... },
         ... // 6 total questions
      ]
   }
}
```

<a id="update-quiz"></a>

### Update an Existing Quiz

Description: Allows updating a quiz. Download quiz contents with one of the get functions, update them, and pass them back with this function to update the content in the database. Returns questions, answers, and answer keys for the quiz with the matching ID.

Caveats:

- You can use the npm package open-triva-db to get a list of categories.
- You must be logged in as an administrator to use this endpoint.

Sample Request:

```javascript
axios.post('/api/content/quiz/{quiz _id number}', {
   {
      date: '2024/10/08',
      category: 'Entertainment: Comics',
      questions:[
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
         { ... },
         ...
      ]
   }
})
```

Sample Response Body:

```json
{ "quiz":
   {
      "date": "2024/10/08",
      "category": "Entertainment: Comics",
      "questions":[
         {
            "type": "boolean",
            "difficulty": "medium",
            "category": "TestQuiz",
            "question": "Does a truck have 5 wheels?",
            "answers": [
                "True",
                "False"
            ],
            "solution": "True"
         },
         { ... },
         ...
      ]
   }
}
```

<a id="delete-quiz"></a>

### Delete a Quiz

Description: Allows updating a quiz. Download quiz contents with one of the get functions, update them, and pass them back with this function to update the content in the database. Returns questions, answers, and answer keys for the quiz with the matching ID.

Caveats:

- You can use the npm package open-triva-db to get a list of categories.
- You must be logged in as an administrator to use this endpoint.

Sample Request:

```javascript
axios.delete("/api/content/quiz/{quiz _id number}");
```
