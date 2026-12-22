'use strict';

const { Category } = require('../domain/category');

class CategoryService {
  constructor({ categoryRepository }) {
    this.categoryRepository = categoryRepository;
  }

  list() {
    return this.categoryRepository.listWithCounts();
  }

  create(data) {
    return this.categoryRepository.create(Category.create(data));
  }
}

module.exports = { CategoryService };
