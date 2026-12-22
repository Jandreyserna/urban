'use strict';

const bcrypt = require('bcryptjs');

/** Adaptador del puerto PasswordHasher usando bcrypt. */
class BcryptPasswordHasher {
  constructor() {
    this.rounds = 10;
  }

  hash(plain) {
    return bcrypt.hash(plain, this.rounds);
  }

  compare(plain, hash) {
    return bcrypt.compare(plain, hash);
  }
}

module.exports = { BcryptPasswordHasher };
