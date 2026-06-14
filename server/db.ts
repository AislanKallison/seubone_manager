import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { InsertUser, users, teams, teamMembers, activities, activityLogs, boardColumns, Activity, ActivityLog } from "../drizzle/schema";
import { ENV } from './_core/env';
import { eq, and, or } from "drizzle-orm";

let _db: any = null;
let _pool: any = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _pool = mysql.createPool(process.env.DATABASE_URL);
      _db = drizzle(_pool);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
      _pool = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const existingUser = await db.select().from(users).where(eq(users.openId, user.openId)).limit(1);

    if (existingUser.length > 0) {
      // Update existing user
      const updateData: Record<string, unknown> = {
        lastSignedIn: new Date(),
      };

      if (user.name !== undefined) updateData.name = user.name;
      if (user.email !== undefined) updateData.email = user.email;
      if (user.loginMethod !== undefined) updateData.loginMethod = user.loginMethod;
      if (user.role !== undefined) updateData.role = user.role;

      await db.update(users).set(updateData).where(eq(users.openId, user.openId));
    } else {
      // Insert new user
      const insertData: InsertUser = {
        openId: user.openId,
        name: user.name || null,
        email: user.email || null,
        loginMethod: user.loginMethod || null,
        role: user.openId === ENV.ownerOpenId ? 'admin' : 'user',
        lastSignedIn: new Date(),
      };

      await db.insert(users).values(insertData);
    }
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getOrCreateTeamForUser(userId: number): Promise<number> {
  if (!_pool) {
    _pool = mysql.createPool(process.env.DATABASE_URL!);
  }

  try {
    const connection = await _pool.getConnection();
    try {
      // Check if user already has a team
      const [existingTeams] = await connection.query(
        'SELECT id FROM teams WHERE ownerId = ? LIMIT 1',
        [userId]
      ) as any;

      if (existingTeams.length > 0) {
        return existingTeams[0].id;
      }

      // Create new team
      const [insertResult] = await connection.query(
        'INSERT INTO teams (name, description, ownerId) VALUES (?, ?, ?)',
        ['Meu Time', 'Time padrão', userId]
      ) as any;

      const teamId = insertResult.insertId as number;

      // Add user as team member
      try {
        await connection.query(
          'INSERT INTO team_members (teamId, userId, role) VALUES (?, ?, ?)',
          [teamId, userId, 'owner']
        );
      } catch (error) {
        console.warn('[Database] Error adding team member:', error);
      }

      // Initialize board columns
      try {
        const columns = [
          { name: 'A Fazer', status: 'a_fazer', order: 0 },
          { name: 'Em Progresso', status: 'em_progresso', order: 1 },
          { name: 'Concluído', status: 'concluido', order: 2 },
        ];

        for (const col of columns) {
          await connection.query(
            'INSERT INTO board_columns (teamId, name, status, `order`) VALUES (?, ?, ?, ?)',
            [teamId, col.name, col.status, col.order]
          );
        }
      } catch (error) {
        console.warn('[Database] Error initializing board columns:', error);
      }

      return teamId;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('[Database] Error in getOrCreateTeamForUser:', error);
    throw error;
  }
}

export async function getTeamMembers(teamId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const members = await db
    .select({
      userId: teamMembers.userId,
      name: users.name,
      email: users.email,
      role: teamMembers.role,
    })
    .from(teamMembers)
    .leftJoin(users, eq(teamMembers.userId, users.id))
    .where(eq(teamMembers.teamId, teamId));

  return members;
}

export async function listActivities(teamId: number, filters?: { status?: string; assignedToId?: number; priority?: string; search?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const conditions: any[] = [eq(activities.teamId, teamId)];

  if (filters?.status) {
    conditions.push(eq(activities.status, filters.status as any));
  }
  if (filters?.assignedToId) {
    conditions.push(eq(activities.assignedToId, filters.assignedToId));
  }
  if (filters?.priority) {
    conditions.push(eq(activities.priority, filters.priority as any));
  }

  return db.select().from(activities).where(and(...conditions));
}

export async function getActivityById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(activities).where(eq(activities.id, id));
}

export async function createActivity(data: {
  teamId: number;
  title: string;
  description?: string;
  priority: "baixa" | "média" | "alta";
  assignedToId?: number;
  dueDate?: Date;
  createdBy: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(activities).values({
    teamId: data.teamId,
    title: data.title,
    description: data.description || null,
    priority: data.priority,
    assignedToId: data.assignedToId || null,
    dueDate: data.dueDate || null,
    createdBy: data.createdBy,
    status: "a_fazer",
    columnId: null,
    order: 0,
  });

  const activityId = (result as any).insertId || 0;

  // Log creation
  if (activityId) {
    await db.insert(activityLogs).values({
      activityId,
      userId: data.createdBy,
      action: "created",
      field: null,
      oldValue: null,
      newValue: null,
    });
  }

  return result;
}

export async function updateActivity(
  id: number,
  data: {
    title?: string;
    description?: string;
    priority?: "baixa" | "média" | "alta";
    status?: "a_fazer" | "em_progresso" | "concluido";
    assignedToId?: number;
    dueDate?: Date;
  },
  userId: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getActivityById(id);
  if (!existing.length) throw new Error("Activity not found");

  const updateData: Record<string, any> = {};
  const changes: Array<{ field: string; oldValue: string; newValue: string }> = [];

  if (data.title !== undefined && data.title !== existing[0].title) {
    updateData.title = data.title;
    changes.push({ field: "title", oldValue: existing[0].title, newValue: data.title });
  }
  if (data.description !== undefined && data.description !== existing[0].description) {
    updateData.description = data.description || null;
    changes.push({ field: "description", oldValue: existing[0].description || "", newValue: data.description });
  }
  if (data.priority !== undefined && data.priority !== existing[0].priority) {
    updateData.priority = data.priority;
    changes.push({ field: "priority", oldValue: existing[0].priority, newValue: data.priority });
  }
  if (data.status !== undefined && data.status !== existing[0].status) {
    updateData.status = data.status;
    changes.push({ field: "status", oldValue: existing[0].status, newValue: data.status });
  }
  if (data.assignedToId !== undefined && data.assignedToId !== existing[0].assignedToId) {
    updateData.assignedToId = data.assignedToId || null;
    changes.push({ field: "assignedToId", oldValue: String(existing[0].assignedToId), newValue: String(data.assignedToId) });
  }
  if (data.dueDate !== undefined && data.dueDate !== existing[0].dueDate) {
    updateData.dueDate = data.dueDate || null;
    changes.push({ field: "dueDate", oldValue: existing[0].dueDate?.toString() || "", newValue: data.dueDate?.toString() || "" });
  }

  if (Object.keys(updateData).length === 0) return;

  await db.update(activities).set(updateData).where(eq(activities.id, id));

  // Log changes
  for (const change of changes) {
    await db.insert(activityLogs).values({
      activityId: id,
      userId,
      action: "updated",
      field: change.field,
      oldValue: change.oldValue,
      newValue: change.newValue,
    });
  }
}

export async function moveActivity(id: number, columnId: number, order: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getActivityById(id);
  if (!existing.length) throw new Error("Activity not found");

  const column = await db.select().from(boardColumns).where(eq(boardColumns.id, columnId)).limit(1);
  if (!column.length) throw new Error("Column not found");

  const newStatus = column[0].status as "a_fazer" | "em_progresso" | "concluido";

  await db.update(activities).set({
    columnId,
    order,
    status: newStatus,
  }).where(eq(activities.id, id));

  await db.insert(activityLogs).values({
    activityId: id,
    userId,
    action: "moved",
    field: "status",
    oldValue: existing[0].status,
    newValue: newStatus,
  });
}

export async function deleteActivity(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(activityLogs).values({
    activityId: id,
    userId,
    action: "deleted",
    field: null,
    oldValue: null,
    newValue: null,
  });

  await db.delete(activities).where(eq(activities.id, id));
}

export async function getActivityLogs(activityId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db
    .select({
      id: activityLogs.id,
      action: activityLogs.action,
      field: activityLogs.field,
      oldValue: activityLogs.oldValue,
      newValue: activityLogs.newValue,
      createdAt: activityLogs.createdAt,
      user: users.name,
    })
    .from(activityLogs)
    .leftJoin(users, eq(activityLogs.userId, users.id))
    .where(eq(activityLogs.activityId, activityId));
}

export async function getDashboardKPIs(teamId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const allActivities = await db.select().from(activities).where(eq(activities.teamId, teamId));

  const byStatus = {
    a_fazer: allActivities.filter((a: any) => a.status === "a_fazer").length,
    em_progresso: allActivities.filter((a: any) => a.status === "em_progresso").length,
    concluido: allActivities.filter((a: any) => a.status === "concluido").length,
  };

  const overdue = allActivities.filter((a: any) => {
    if (!a.dueDate || a.status === "concluido") return false;
    return new Date(a.dueDate) < new Date();
  }).length;

  const byAssignee: Record<number, number> = {};
  allActivities.forEach((a: any) => {
    if (a.assignedToId) {
      byAssignee[a.assignedToId] = (byAssignee[a.assignedToId] || 0) + 1;
    }
  });

  const completionRate = allActivities.length > 0 ? Math.round((byStatus.concluido / allActivities.length) * 100) : 0;

  return {
    total: allActivities.length,
    byStatus,
    overdue,
    byAssignee,
    completionRate,
  };
}

export async function getBoardColumns(teamId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(boardColumns).where(eq(boardColumns.teamId, teamId));
}

export async function initializeBoardColumns(teamId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  try {
    const defaultColumns = [
      { name: "A Fazer", status: "a_fazer", order: 0 },
      { name: "Em Progresso", status: "em_progresso", order: 1 },
      { name: "Concluído", status: "concluido", order: 2 },
    ];

    for (const col of defaultColumns) {
      try {
        await db.insert(boardColumns).values({
          teamId: teamId,
          name: col.name,
          status: col.status,
          order: col.order,
        } as any);
      } catch (error) {
        console.warn("[Database] Error inserting board column:", error);
      }
    }
  } catch (error) {
    console.error("[Database] Error initializing board columns:", error);
  }
}
