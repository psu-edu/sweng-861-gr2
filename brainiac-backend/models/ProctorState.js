const mongoose = require('mongoose');

const proctorSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", requried: true },
    currentQuestion: { type: Number, required: true },
    currentScore: { type: Number, required: true },
    questionStartTime: { type: Date },
    state: { type: String, enum: ['In Progress', 'Complete'], required: true}
})

const ProctorState = mongoose.model('ProctorState', proctorSchema)
module.exports = ProctorState;