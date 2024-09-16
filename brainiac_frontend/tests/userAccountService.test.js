const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')
const { createUser, validateUser } = require('../services/userAccountService')
const User = require('../models/User')

let mongoServer

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create()
  const uri = mongoServer.getUri()
  await mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
})

afterAll(async () => {
  await mongoose.disconnect()
  await mongoServer.stop()
})

beforeEach(async () => {
  await User.deleteMany({})
})

describe('User Account Service', () => {
  describe('createUser', () => {
    it('should create a new user with a hashed password', async () => {
      const userCredentials = {
        username: 'newUser',
        email: 'newUser@brainiac.com',
        password: 'TestPassword123!',
      }

      const newUser = await createUser(userCredentials)
      expect(newUser).not.toBeNull()
      expect(newUser.username).toBe(userCredentials.username)
      expect(newUser.email).toBe(userCredentials.email)
      expect(newUser.password).not.toBe(userCredentials.password) // Ensure password is hashed
    })

    it('should not allow duplicate usernames or emails', async () => {
      const userCredentials = {
        username: 'newUser',
        email: 'newUser@brainiac.com',
        password: 'TestPassword123!',
      }

      await createUser(userCredentials)

      await expect(
        createUser({
          username: 'differentNewUser',
          email: 'newUser@brainiac.com',
          password: 'DifferentTestPassword123!',
        }),
      ).rejects.toThrow('Username or email already exists')

      await expect(
        createUser({
          username: 'newUser',
          email: 'differentNewUser@brainiac.com',
          password: 'DifferentTestPassword123!',
        }),
      ).rejects.toThrow('Username or email already exists')
    })
  })

  describe('validateUser', () => {
    it('should validate a user with valid user credentials', async () => {
      const userCredentials = {
        username: 'newUser',
        email: 'newUser@brainiac.com',
        password: 'TestPassword123!',
      }

      await createUser(userCredentials)

      const isValid = await validateUser(
        userCredentials.username,
        userCredentials.password,
      )
      expect(isValid).toBe(true)
    })

    it('should not validate a user with invalid user credentials', async () => {
      const userCredentials = {
        username: 'newUser',
        email: 'newUser@brainiac.com',
        password: 'TestPassword123!',
      }

      await createUser(userCredentials)

      const isValid = await validateUser(
        userCredentials.username,
        'WrongTestPassword123!',
      )
      expect(isValid).toBe(false)
    })
  })
})
