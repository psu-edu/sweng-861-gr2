const validateUsername = (username) => {
  const maxLength = 18
  // const isUnique = /* function to check if username is unique */;

  return username.length <= maxLength && isUnique
}

const validatePassword = (password) => {
  const minLength = 8
  const hasUppercase = /[A-Z]/.test(password)
  const hasLowercase = /[a-z]/.test(password)
  const hasNumber = /\d/.test(password)
  const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password)

  return (
    password.length >= minLength &&
    hasUppercase &&
    hasLowercase &&
    hasNumber &&
    hasSymbol
  )
}

module.exports = { validateUsername, validatePassword }
