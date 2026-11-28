import { myPool } from "../config/myPool.js";
import { CategoryMapper } from "../mappers/CategoryMapper.js";

export class CategoryRepository {
  constructor(pool = myPool) {
    this.pool = pool;
  }

  async findAll() {
    const query = `
      SELECT id, name, description, created_at, updated_at
      FROM categories
      WHERE deleted_at IS NULL
      ORDER BY id ASC
    `;

    const [rows] = await this.pool.execute(query);
    return rows.map((row) => CategoryMapper.toDomain(row));
  }

  async findById(id) {
    const query = `
      SELECT id, name, description, created_at, updated_at
      FROM categories
      WHERE id = ? AND deleted_at IS NULL
    `;

    const [rows] = await this.pool.execute(query, [id]);
    return rows.length > 0 ? CategoryMapper.toDomain(rows[0]) : null;
  }

  async create(category) {
    const query = `
      INSERT INTO categories (name, description)
      VALUES (?, ?)
    `;

    const data = CategoryMapper.toPersistence(category);
    const [result] = await this.pool.execute(query, [data.name, data.description]);
    return result.insertId;
  }

  async update(category) {
    const query = `
      UPDATE categories
      SET name = ?, description = ?
      WHERE id = ? AND deleted_at IS NULL
    `;

    const data = CategoryMapper.toPersistence(category);
    const [result] = await this.pool.execute(query, [data.name, data.description, category.id]);
    return result.affectedRows > 0;
  }

  async delete(category) {
    const query = `
      UPDATE categories
      SET deleted_at = NOW()
      WHERE id = ? AND deleted_at IS NULL
    `;

    const [result] = await this.pool.execute(query, [category.id]);
    return result.affectedRows > 0;
  }
}
