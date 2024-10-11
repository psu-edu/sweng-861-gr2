require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_DB);

const proctorSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", requried: true },
    currentQuestion: { type: Number, required: true },
    currentScore: { type: Number, required: true },
    questionStartTime: { type: Date }
})

const ProctorState = mongoose.model('ProctorState', proctorSchema)
module.exports = ProctorState;