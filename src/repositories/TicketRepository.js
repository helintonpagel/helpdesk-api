import { myPool } from "../config/myPool.js";
import { TicketMapper } from "../mappers/TicketMapper.js";

export class TicketRepository {
  constructor(pool = myPool) {
    this.pool = pool;
  }

  async findAll(filters = {}) {
    const { where, params } = this.#buildWhere(filters);
    const query = `
      SELECT *
      FROM vw_ticket_details
      ${where}
      ORDER BY created_at DESC;
    `;

    const [rows] = await this.pool.execute(query, params);
    return rows.map((row) => TicketMapper.toDomain(row));
  }

  #buildWhere(filters) {
    const conditions = ["deleted_at IS NULL"];
    const params = [];

    if (filters.status) {
      conditions.push("status = ?");
      params.push(filters.status);
    }

    if (filters.priority) {
      conditions.push("priority = ?");
      params.push(filters.priority);
    }

    if (filters.categoryId) {
      conditions.push("category_id = ?");
      params.push(filters.categoryId);
    }

    return { where: `WHERE ${conditions.join(" AND ")}`, params };
  }

  async findById(id) {
    const query = `
      SELECT *
      FROM vw_ticket_details
      WHERE id = ? AND deleted_at IS NULL;
    `;

    const [rows] = await this.pool.execute(query, [id]);
    return rows.length > 0 ? TicketMapper.toDomain(rows[0]) : null;
  }

  async countByStatus() {
    const query = `
      SELECT status, COUNT(*) as count
      FROM tickets
      WHERE deleted_at IS NULL
      GROUP BY status;
    `;

    const [rows] = await this.pool.execute(query);

    const counts = { OPEN: 0, IN_PROGRESS: 0, CLOSED: 0 };
    rows.forEach((row) => {
      counts[row.status] = Number(row.count);
    });

    return counts;
  }

  async create(ticket) {
    const query = `
      INSERT INTO tickets (requester_id, category_id, technician_id, title, description, status, priority, solution)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?);
    `;

    const data = TicketMapper.toPersistence(ticket);
    const [result] = await this.pool.execute(query, [
      data.requester_id,
      data.category_id,
      data.technician_id,
      data.title,
      data.description,
      data.status,
      data.priority,
      data.solution,
    ]);
    return result.insertId;
  }

  async update(ticket) {
    const query = `
      UPDATE tickets
      SET requester_id = ?, category_id = ?, technician_id = ?, title = ?, description = ?, status = ?, priority = ?, solution = ?
      WHERE id = ? AND deleted_at IS NULL;
    `;

    const data = TicketMapper.toPersistence(ticket);
    const [result] = await this.pool.execute(query, [
      data.requester_id,
      data.category_id,
      data.technician_id,
      data.title,
      data.description,
      data.status,
      data.priority,
      data.solution,
      ticket.id,
    ]);
    return result.affectedRows > 0;
  }

  async delete(ticket) {
    const query = `
      UPDATE tickets
      SET deleted_at = NOW()
      WHERE id = ? AND deleted_at IS NULL;
    `;

    const [result] = await this.pool.execute(query, [ticket.id]);
    return result.affectedRows > 0;
  }
}
