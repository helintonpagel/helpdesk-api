import { myPool } from "../config/myPool.js";
import { TechnicianMapper } from "../mappers/TechnicianMapper.js";

export class TechnicianRepository {
  constructor(pool = myPool) {
    this.pool = pool;
  }

  async findAll() {
    const query = `
      SELECT id, name, email, created_at, updated_at
      FROM technicians
      WHERE deleted_at IS NULL
      ORDER BY id ASC
    `;

    const [rows] = await this.pool.execute(query);
    return rows.map((row) => TechnicianMapper.toDomain(row));
  }

  async findById(id) {
    const query = `
      SELECT id, name, email, created_at, updated_at
      FROM technicians
      WHERE id = ? AND deleted_at IS NULL
    `;

    const [rows] = await this.pool.execute(query, [id]);
    return rows.length > 0 ? TechnicianMapper.toDomain(rows[0]) : null;
  }

  async findByEmail(email) {
    const query = `
      SELECT id, name, email, created_at, updated_at
      FROM technicians
      WHERE email = ? AND deleted_at IS NULL
    `;

    const [rows] = await this.pool.execute(query, [email]);
    return rows.length > 0 ? TechnicianMapper.toDomain(rows[0]) : null;
  }

  async create(technician) {
    const query = `
      INSERT INTO technicians (name, email)
      VALUES (?, ?)
    `;

    const data = TechnicianMapper.toPersistence(technician);
    const [result] = await this.pool.execute(query, [data.name, data.email]);
    return result.insertId;
  }

  async update(technician) {
    const query = `
      UPDATE technicians
      SET name = ?, email = ?
      WHERE id = ? AND deleted_at IS NULL
    `;

    const data = TechnicianMapper.toPersistence(technician);
    const [result] = await this.pool.execute(query, [data.name, data.email, technician.id]);
    return result.affectedRows > 0;
  }

  async delete(technician) {
    const query = `
      UPDATE technicians
      SET deleted_at = NOW()
      WHERE id = ? AND deleted_at IS NULL
    `;

    const [result] = await this.pool.execute(query, [technician.id]);
    return result.affectedRows > 0;
  }
}
