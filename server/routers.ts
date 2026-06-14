import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  getOrCreateTeamForUser,
  getTeamMembers,
  listActivities,
  getActivityById,
  createActivity,
  updateActivity,
  moveActivity,
  deleteActivity,
  getActivityLogs,
  getDashboardKPIs,
  getBoardColumns,
  initializeBoardColumns,
} from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Teams procedures
  teams: router({
    getOrCreate: protectedProcedure.query(async ({ ctx }) => {
      const teamId = await getOrCreateTeamForUser(ctx.user.id);
      return { teamId };
    }),

    getMembers: protectedProcedure.query(async ({ ctx }) => {
      const teamId = await getOrCreateTeamForUser(ctx.user.id);
      return getTeamMembers(teamId);
    }),
  }),

  // Activities procedures
  activities: router({
    list: protectedProcedure
      .input(
        z.object({
          status: z.string().optional(),
          assignedToId: z.number().optional(),
          priority: z.string().optional(),
          search: z.string().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const teamId = await getOrCreateTeamForUser(ctx.user.id);
        return listActivities(teamId, input);
      }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const result = await getActivityById(input.id);
        return result[0] || null;
      }),

    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1),
          description: z.string().optional(),
          priority: z.enum(["baixa", "média", "alta"]),
          assignedToId: z.number().optional(),
          dueDate: z.date().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const teamId = await getOrCreateTeamForUser(ctx.user.id);
        return createActivity({
          teamId,
          title: input.title,
          description: input.description,
          priority: input.priority,
          assignedToId: input.assignedToId,
          dueDate: input.dueDate,
          createdBy: ctx.user.id,
        });
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          priority: z.enum(["baixa", "média", "alta"]).optional(),
          status: z.enum(["a_fazer", "em_progresso", "concluido"]).optional(),
          assignedToId: z.number().optional(),
          dueDate: z.date().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return updateActivity(id, data, ctx.user.id);
      }),

    move: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          columnId: z.number(),
          order: z.number(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return moveActivity(input.id, input.columnId, input.order, ctx.user.id);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteActivity(input.id, ctx.user.id);
        return { success: true };
      }),

    getLogs: protectedProcedure
      .input(z.object({ activityId: z.number() }))
      .query(async ({ input }) => {
        return getActivityLogs(input.activityId);
      }),
  }),

  // Board procedures
  board: router({
    getColumns: protectedProcedure.query(async ({ ctx }) => {
      const teamId = await getOrCreateTeamForUser(ctx.user.id);
      return getBoardColumns(teamId);
    }),

    initialize: protectedProcedure.mutation(async ({ ctx }) => {
      const teamId = await getOrCreateTeamForUser(ctx.user.id);
      return initializeBoardColumns(teamId);
    }),
  }),

  // Dashboard procedures
  dashboard: router({
    getKPIs: protectedProcedure.query(async ({ ctx }) => {
      const teamId = await getOrCreateTeamForUser(ctx.user.id);
      return getDashboardKPIs(teamId);
    }),
  }),

  // Subtasks procedures
  subtasks: router({
    create: protectedProcedure
      .input(
        z.object({
          activityId: z.number(),
          title: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.execute(
          `INSERT INTO subtasks (activityId, title, \`order\`, createdAt, updatedAt) VALUES (?, ?, 0, NOW(), NOW())`,
          [input.activityId, input.title]
        );
        return { id: result[0].insertId, ...input, completed: 0 };
      }),

    toggle: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          completed: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        await db.execute(
          `UPDATE subtasks SET completed = ?, updatedAt = NOW() WHERE id = ?`,
          [input.completed, input.id]
        );
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        await db.execute(`DELETE FROM subtasks WHERE id = ?`, [input.id]);
        return { success: true };
      }),

    list: protectedProcedure
      .input(z.object({ activityId: z.number() }))
      .query(async ({ input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.execute(
          `SELECT * FROM subtasks WHERE activityId = ? ORDER BY \`order\` ASC`,
          [input.activityId]
        );
        return result[0];
      }),
  }),

  // Comments procedures
  comments: router({
    create: protectedProcedure
      .input(
        z.object({
          activityId: z.number(),
          content: z.string().min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.execute(
          `INSERT INTO activity_comments (activityId, userId, content, createdAt, updatedAt) VALUES (?, ?, ?, NOW(), NOW())`,
          [input.activityId, ctx.user.id, input.content]
        );
        return { id: result[0].insertId, ...input, userId: ctx.user.id, createdAt: new Date() };
      }),

    list: protectedProcedure
      .input(z.object({ activityId: z.number() }))
      .query(async ({ input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.execute(
          `SELECT ac.*, u.name, u.email FROM activity_comments ac LEFT JOIN users u ON ac.userId = u.id WHERE ac.activityId = ? ORDER BY ac.createdAt DESC`,
          [input.activityId]
        );
        return result[0];
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        await db.execute(`DELETE FROM activity_comments WHERE id = ?`, [input.id]);
        return { success: true };
      }),
  }),

  // Approvals procedures
  approvals: router({
    request: protectedProcedure
      .input(z.object({ activityId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.execute(
          `INSERT INTO activity_approvals (activityId, requestedBy, approval_status, requestedAt) VALUES (?, ?, 'pending', NOW())`,
          [input.activityId, ctx.user.id]
        );
        return { id: result[0].insertId, ...input, status: "pending", requestedBy: ctx.user.id };
      }),

    approve: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        await db.execute(
          `UPDATE activity_approvals SET approval_status = 'approved', approvedBy = ?, respondedAt = NOW() WHERE id = ?`,
          [ctx.user.id, input.id]
        );
        // Update activity status to concluido
        const approval = await db.execute(`SELECT activityId FROM activity_approvals WHERE id = ?`, [input.id]);
        if (approval[0]?.length > 0) {
          await db.execute(`UPDATE activities SET status = 'concluido' WHERE id = ?`, [approval[0][0].activityId]);
        }
        return { success: true };
      }),

    reject: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          reason: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        await db.execute(
          `UPDATE activity_approvals SET approval_status = 'rejected', approvedBy = ?, rejectionReason = ?, respondedAt = NOW() WHERE id = ?`,
          [ctx.user.id, input.reason, input.id]
        );
        return { success: true };
      }),

    list: protectedProcedure
      .input(z.object({ activityId: z.number() }))
      .query(async ({ input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.execute(
          `SELECT aa.*, u.name as requestedByName, a.name as approvedByName FROM activity_approvals aa LEFT JOIN users u ON aa.requestedBy = u.id LEFT JOIN users a ON aa.approvedBy = a.id WHERE aa.activityId = ? ORDER BY aa.requestedAt DESC`,
          [input.activityId]
        );
        return result[0];
      }),
  }),

  // Time tracking procedures
  timeTracking: router({
    start: protectedProcedure
      .input(z.object({ activityId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.execute(
          `INSERT INTO time_tracking (activityId, userId, startTime, createdAt) VALUES (?, ?, NOW(), NOW())`,
          [input.activityId, ctx.user.id]
        );
        return { id: result[0].insertId, ...input, startTime: new Date(), userId: ctx.user.id };
      }),

    stop: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          description: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        // Get start time
        const tracking = await db.execute(`SELECT startTime FROM time_tracking WHERE id = ?`, [input.id]);
        if (tracking[0]?.length === 0) throw new Error("Time tracking not found");
        const startTime = new Date(tracking[0][0].startTime);
        const endTime = new Date();
        const durationMinutes = Math.round((endTime.getTime() - startTime.getTime()) / 60000);
        await db.execute(
          `UPDATE time_tracking SET endTime = NOW(), durationMinutes = ?, description = ? WHERE id = ?`,
          [durationMinutes, input.description || null, input.id]
        );
        return { success: true, durationMinutes };
      }),

    getTotalHours: protectedProcedure
      .input(z.object({ activityId: z.number() }))
      .query(async ({ input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.execute(
          `SELECT SUM(durationMinutes) as totalMinutes FROM time_tracking WHERE activityId = ? AND durationMinutes IS NOT NULL`,
          [input.activityId]
        );
        const totalMinutes = result[0]?.[0]?.totalMinutes || 0;
        return { totalHours: (totalMinutes / 60).toFixed(2), totalMinutes };
      }),

    list: protectedProcedure
      .input(z.object({ activityId: z.number() }))
      .query(async ({ input }) => {
        const db = await require("./db").getDb();
        if (!db) throw new Error("Database not available");
        const result = await db.execute(
          `SELECT tt.*, u.name FROM time_tracking tt LEFT JOIN users u ON tt.userId = u.id WHERE tt.activityId = ? ORDER BY tt.createdAt DESC`,
          [input.activityId]
        );
        return result[0];
      }),
  }),
});

export type AppRouter = typeof appRouter;
