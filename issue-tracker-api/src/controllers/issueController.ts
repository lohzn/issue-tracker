import { Request, Response } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middleware/auth';
import {
  createIssueSchema,
  listIssuesQuerySchema,
  updateIssueSchema,
} from '../validators/issueSchemas';

export const createIssue = async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const parsed = createIssueSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid input',
      errors: parsed.error.flatten(),
    });
  }

  const issue = await prisma.issue.create({
    data: {
      ...parsed.data,
      createdById: req.userId,
    },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  return res.status(201).json({
    message: 'Issue created successfully',
    issue,
  });
};

export const listIssues = async (req: Request, res: Response) => {
  const parsed = listIssuesQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid query params',
      errors: parsed.error.flatten(),
    });
  }

  const { page, limit, search, status, priority, severity } = parsed.data;
  const skip = (page - 1) * limit;

  const where = {
    ...(status ? { status } : {}),
    ...(priority ? { priority } : {}),
    ...(severity ? { severity } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search } },
            { description: { contains: search } },
          ],
        }
      : {}),
  };

  const [issues, total] = await Promise.all([
    prisma.issue.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        assignedTo: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.issue.count({ where }),
  ]);

  return res.json({
    issues,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
};

export const getIssueById = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'Invalid issue id' });
  }

  const issue = await prisma.issue.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  if (!issue) {
    return res.status(404).json({ message: 'Issue not found' });
  }

  return res.json({ issue });
};

export const getIssueStats = async (_req: AuthRequest, res: Response) => {
  const grouped = await prisma.issue.groupBy({
    by: ['status'],
    _count: { status: true },
  });

  const stats = {
    OPEN: 0,
    IN_PROGRESS: 0,
    RESOLVED: 0,
    CLOSED: 0,
  };

  for (const row of grouped) {
    stats[row.status] = row._count.status;
  }

  return res.json({ stats });
};

export const updateIssue = async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'Invalid issue id' });
  }

  const parsed = updateIssueSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: 'Invalid input',
      errors: parsed.error.flatten(),
    });
  }

  if (Object.keys(parsed.data).length === 0) {
    return res.status(400).json({ message: 'No fields provided for update' });
  }

  const existing = await prisma.issue.findUnique({
    where: { id },
    select: { id: true, createdById: true },
  });

  if (!existing) {
    return res.status(404).json({ message: 'Issue not found' });
  }

  // only creator can edit
  if (existing.createdById !== req.userId) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const updated = await prisma.issue.update({
    where: { id },
    data: parsed.data,
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  return res.json({
    message: 'Issue updated successfully',
    issue: updated,
  });
};

export const deleteIssue = async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'Invalid issue id' });
  }

  const existing = await prisma.issue.findUnique({
    where: { id },
    select: { id: true, createdById: true },
  });

  if (!existing) {
    return res.status(404).json({ message: 'Issue not found' });
  }

  // only creator can delete
  if (existing.createdById !== req.userId) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  await prisma.issue.delete({ where: { id } });

  return res.json({ message: 'Issue deleted successfully' });
};