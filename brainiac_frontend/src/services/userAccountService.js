const bcrypt = require('bcrypt')
const User = require('../../models/User')

const saltRounds = 10

/**
 * Creates a new user with a hashed password.
 * @param {Object} userCredentials - The data (username, email, password) to create a new user.
 * @returns {Promise<Object>} - The new user.
 */
const createUser = async (userCredentials) => {
  const { username, email, password } = userCredentials

  // Check for existing user by username or password
  const existingUser = await User.findOne({ $or: [{ username }, { email }] })
  if (existingUser) {
    throw new Error('Username or email already exists')
  }

  // In further implementations, we will check that the user credentials are valid (ex. email address correct format, password has a special character, etc.)

  // Hashed password using bcyrpt
  const hashedPassword = await bcrypt.hash(password, saltRounds)

  // Create user
  const newUser = new User({ username, email, password: hashedPassword })
  return newUser.save()
}

/**
 * Validates user credentials.
 * @param {string} username - The username of the user.
 * @param {string} password - The password of the user.
 * @returns {Promise<boolean>} - Valid or invalid (true or false).
 */
const validateUser = async (username, password) => {
  const user = await User.findOne({ username })
  if (!user) {
    return false
  }

  // Check is password matches hashed password
  const passwordsMatch = await bcrypt.compare(password, user.password)
  return passwordsMatch
}

module.exports = {
  createUser,
  validateUser,
}
