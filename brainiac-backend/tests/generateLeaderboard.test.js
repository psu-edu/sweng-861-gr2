// const generateLeaderboard = require("../generateLeaderboard");
// const mockingoose = require('mockingoose');
// const model = requrie('./userDataModel')

// describe('Verify Leaderboard Generation', () => {
//     beforeEach(() => {
//         // Build a mock version of the userData table
//         const _doc = {
//             'User A': {
//                 user_id: 'User A',
//                 friends_list: ['User B'],
//                 score: 60
//             },
//             'User B': {
//                 user_id: 'User B',
//                 friends_list: ['User C'],
//                 score: 75
//             },
//             'User C': {
//                 user_id: 'User C',
//                 friends_list: ['User A', 'User B'],
//                 score: 100
//             }
//         };
//         // mock the userData database table using mockingoose
//         mockingoose(model).toReturn(_doc, 'userData')

//         // Expected Responses:
//         const leaderboardUserA = {
//             'User B':{
//                 'score':75,
//                 'rank':1
//             },
//             'User A':{
//                 'score':60,
//                 'rank':2
//             }
//         };
//         const leaderboardUserB = {
//             'User C':{
//                 'score':100,
//                 'rank':1
//             },
//             'User B':{
//                 'score':75,
//                 'rank':2
//             }
//         };
//         const leaderboardUserC = {
//             'User C':{
//                 'score':100,
//                 'rank':1
//             },
//             'User B':{
//                 'score':75,
//                 'rank':2
//             },
//             'User A':{
//                 'score':60,
//                 'rank':3
//             }
//         };
//     });

//     // Execute tests
//     test('User A Leaderboard', () =>{
//         expect(generateLeaderboard('User A')).toBe(leaderboardUserA);
//     });

//     test('User B Leaderboard', () =>{
//         expect(generateLeaderboard('User B')).toBe(leaderboardUserB);
//     });

//     test('User C Leaderboard', () =>{
//         expect(generateLeaderboard('User C')).toBe(leaderboardUserC);
//     });

// });
