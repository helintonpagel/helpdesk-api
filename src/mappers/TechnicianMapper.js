import { Technician } from "../models/Technician.js";

export class TechnicianMapper {
  static toDomain(data) {
    return new Technician({
      id: data.id,
      name: data.name,
      email: data.email,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  }

  static toPersistence(technician) {
    return {
      name: technician.name,
      email: technician.email,
    };
  }
}
