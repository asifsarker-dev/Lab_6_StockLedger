const User = require('../models/User');

class UserRepository {
  async findByEmail(email) {
    return User.findOne({ email: email.toLowerCase().trim() });
  }

  async create(userData) {
    return User.create(userData);
  }
}

module.exports = UserRepository;
