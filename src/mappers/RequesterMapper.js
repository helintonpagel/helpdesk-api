import { Requester } from "../models/Requester.js";

export class RequesterMapper {
  static toDomain(data) {
    return new Requester({
      id: data.id,
      name: data.name,
      email: data.email,
      department: data.department,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  }

  static toPersistence(requester) {
    return {
      name: requester.name,
      email: requester.email,
      department: requester.department,
    };
  }
}
