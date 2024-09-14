const checkIfAdmin = (userInfo) => {
    return userInfo.privileges == 'administrator';
}

module.exports = checkIfAdmin;