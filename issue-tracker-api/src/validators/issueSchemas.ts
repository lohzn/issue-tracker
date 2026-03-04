import { z } from 'zod';

const statusEnum = z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']);
const priorityEnum = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
const severityEnum = z.enum(['MINOR', 'MAJOR', 'CRITICAL']);

export const createIssueSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  description: z.string().trim().min(5, 'Description must be at least 5 characters'),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  severity: severityEnum.optional(),
  assignedToId: z.number().int().positive().optional(),
});

export const updateIssueSchema = createIssueSchema.partial();

export const listIssuesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().trim().optional(),
  status: statusEnum.optional(),
  priority: priorityEnum.optional(),
  severity: severityEnum.optional(),
});