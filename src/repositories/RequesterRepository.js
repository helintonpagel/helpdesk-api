import { myPool } from "../config/myPool.js";
import { RequesterMapper } from "../mappers/RequesterMapper.js";

export class RequesterRepository {
  constructor(pool = myPool) {
    this.pool = pool;
  }

  async findAll() {
    const query = `
      SELECT id, name, email, department, created_at, updated_at
      FROM requesters
      WHERE deleted_at IS NULL
      ORDER BY id ASC
    `;

    const [rows] = await this.pool.execute(query);
    return rows.map((row) => RequesterMapper.toDomain(row));
  }

  async findById(id) {
    const query = `
      SELECT id, name, email, department, created_at, updated_at
      FROM requesters
      WHERE id = ? AND deleted_at IS NULL
    `;

    const [rows] = await this.pool.execute(query, [id]);
    return rows.length > 0 ? RequesterMapper.toDomain(rows[0]) : null;
  }

  async findByEmail(email) {
    const query = `
      SELECT id, name, email, department, created_at, updated_at
      FROM requesters
      WHERE email = ? AND deleted_at IS NULL
    `;

    const [rows] = await this.pool.execute(query, [email]);
    return rows.length > 0 ? RequesterMapper.toDomain(rows[0]) : null;
  }

  async create(requester) {
    const query = `
      INSERT INTO requesters (name, email, department)
      VALUES (?, ?, ?)
    `;

    const data = RequesterMapper.toPersistence(requester);
    const [result] = await this.pool.execute(query, [data.name, data.email, data.department]);
    return result.insertId;
  }

  async update(requester) {
    const query = `
      UPDATE requesters
      SET name = ?, email = ?, department = ?
      WHERE id = ? AND deleted_at IS NULL
    `;

    const data = RequesterMapper.toPersistence(requester);
    const [result] = await this.pool.execute(query, [data.name, data.email, data.department, requester.id]);
    return result.affectedRows > 0;
  }

  async delete(requester) {
    const query = `
      UPDATE requesters
      SET deleted_at = NOW()
      WHERE id = ? AND deleted_at IS NULL
    `;

    const [result] = await this.pool.execute(query, [requester.id]);
    return result.affectedRows > 0;
  }
}
