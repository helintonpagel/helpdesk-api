import { Ticket } from "../models/Ticket.js";
import { Requester } from "../models/Requester.js";
import { Category } from "../models/Category.js";
import { Technician } from "../models/Technician.js";

export class TicketMapper {
  static toDomain(data) {
    return new Ticket({
      id: data.id,
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      solution: data.solution,
      requester: new Requester({
        id: data.requester_id,
        name: data.requester_name,
        email: data.requester_email,
        department: data.requester_department,
      }),
      category: new Category({
        id: data.category_id,
        name: data.category_name,
        description: data.category_description,
      }),
      technician: data.technician_id
        ? new Technician({
            id: data.technician_id,
            name: data.technician_name,
            email: data.technician_email,
          })
        : null,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  }

  static toPersistence(ticket) {
    return {
      title: ticket.title,
      description: ticket.description,
      status: ticket.status,
      priority: ticket.priority,
      solution: ticket.solution,
      requester_id: ticket.requester.id,
      category_id: ticket.category.id,
      technician_id: ticket.technician ? ticket.technician.id : null,
    };
  }
}
