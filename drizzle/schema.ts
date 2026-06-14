import {
  mysqlTable,
  int,
  varchar,
  text,
  timestamp,
  mysqlEnum,
} from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

// Enums
export const activityStatusEnum = mysqlEnum("activity_status", ["a_fazer", "em_progresso", "concluido"]);
export const priorityEnum = mysqlEnum("priority", ["baixa", "média", "alta"]);

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: varchar("role", { length: 20 }).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Teams table
export const teams = mysqlTable("teams", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  ownerId: int("ownerId").notNull().references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Team = typeof teams.$inferSelect;
export type InsertTeam = typeof teams.$inferInsert;

// Team members table
export const teamMembers = mysqlTable("team_members", {
  id: int("id").autoincrement().primaryKey(),
  teamId: int("teamId").notNull().references(() => teams.id, { onDelete: "cascade" }),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 50 }).default("member").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TeamMember = typeof teamMembers.$inferSelect;
export type InsertTeamMember = typeof teamMembers.$inferInsert;

// Board columns table
export const boardColumns = mysqlTable("board_columns", {
  id: int("id").autoincrement().primaryKey(),
  teamId: int("teamId").notNull().references(() => teams.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  status: varchar("status", { length: 50 }).notNull(),
  order: int("order").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BoardColumn = typeof boardColumns.$inferSelect;
export type InsertBoardColumn = typeof boardColumns.$inferInsert;

// Activities table
export const activities = mysqlTable("activities", {
  id: int("id").autoincrement().primaryKey(),
  teamId: int("teamId").notNull().references(() => teams.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  priority: mysqlEnum("priority", ["baixa", "média", "alta"]).default("média").notNull(),
  status: mysqlEnum("status", ["a_fazer", "em_progresso", "concluido"]).default("a_fazer").notNull(),
  assignedToId: int("assignedToId").references(() => users.id, { onDelete: "set null" }),
  dueDate: timestamp("dueDate"),
  columnId: int("columnId").references(() => boardColumns.id, { onDelete: "set null" }),
  order: int("order").default(0),
  createdBy: int("createdBy").notNull().references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Activity = typeof activities.$inferSelect;
export type InsertActivity = typeof activities.$inferInsert;

// Activity logs table
export const activityLogs = mysqlTable("activity_logs", {
  id: int("id").autoincrement().primaryKey(),
  activityId: int("activityId").notNull().references(() => activities.id, { onDelete: "cascade" }),
  userId: int("userId").notNull().references(() => users.id),
  action: varchar("action", { length: 50 }).notNull(),
  field: varchar("field", { length: 100 }),
  oldValue: text("oldValue"),
  newValue: text("newValue"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = typeof activityLogs.$inferInsert;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  teams: many(teams),
  teamMembers: many(teamMembers),
  activities: many(activities),
  activityLogs: many(activityLogs),
}));

export const teamsRelations = relations(teams, ({ one, many }) => ({
  owner: one(users, { fields: [teams.ownerId], references: [users.id] }),
  members: many(teamMembers),
  activities: many(activities),
  columns: many(boardColumns),
}));

// Subtasks table
export const subtasks = mysqlTable("subtasks", {
  id: int("id").autoincrement().primaryKey(),
  activityId: int("activityId").notNull().references(() => activities.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  completed: int("completed").default(0).notNull(),
  order: int("order").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subtask = typeof subtasks.$inferSelect;
export type InsertSubtask = typeof subtasks.$inferInsert;

// Activity comments table
export const activityComments = mysqlTable("activity_comments", {
  id: int("id").autoincrement().primaryKey(),
  activityId: int("activityId").notNull().references(() => activities.id, { onDelete: "cascade" }),
  userId: int("userId").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ActivityComment = typeof activityComments.$inferSelect;
export type InsertActivityComment = typeof activityComments.$inferInsert;

// Activity approvals table
export const activityApprovals = mysqlTable("activity_approvals", {
  id: int("id").autoincrement().primaryKey(),
  activityId: int("activityId").notNull().references(() => activities.id, { onDelete: "cascade" }),
  requestedBy: int("requestedBy").notNull().references(() => users.id),
  approvedBy: int("approvedBy").references(() => users.id),
  status: mysqlEnum("approval_status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  rejectionReason: text("rejectionReason"),
  requestedAt: timestamp("requestedAt").defaultNow().notNull(),
  respondedAt: timestamp("respondedAt"),
});

export type ActivityApproval = typeof activityApprovals.$inferSelect;
export type InsertActivityApproval = typeof activityApprovals.$inferInsert;

// Time tracking table
export const timeTracking = mysqlTable("time_tracking", {
  id: int("id").autoincrement().primaryKey(),
  activityId: int("activityId").notNull().references(() => activities.id, { onDelete: "cascade" }),
  userId: int("userId").notNull().references(() => users.id),
  startTime: timestamp("startTime").notNull(),
  endTime: timestamp("endTime"),
  durationMinutes: int("durationMinutes"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TimeTracking = typeof timeTracking.$inferSelect;
export type InsertTimeTracking = typeof timeTracking.$inferInsert;

// Activity attachments table
export const activityAttachments = mysqlTable("activity_attachments", {
  id: int("id").autoincrement().primaryKey(),
  activityId: int("activityId").notNull().references(() => activities.id, { onDelete: "cascade" }),
  userId: int("userId").notNull().references(() => users.id),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileSize: int("fileSize"),
  mimeType: varchar("mimeType", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActivityAttachment = typeof activityAttachments.$inferSelect;
export type InsertActivityAttachment = typeof activityAttachments.$inferInsert;

// Relations
export const activitiesRelations = relations(activities, ({ one, many }) => ({
  team: one(teams, { fields: [activities.teamId], references: [teams.id] }),
  assignedTo: one(users, { fields: [activities.assignedToId], references: [users.id] }),
  createdByUser: one(users, { fields: [activities.createdBy], references: [users.id] }),
  column: one(boardColumns, { fields: [activities.columnId], references: [boardColumns.id] }),
  logs: many(activityLogs),
  subtasks: many(subtasks),
  comments: many(activityComments),
  approvals: many(activityApprovals),
  timeTracking: many(timeTracking),
  attachments: many(activityAttachments),
}));

export const subtasksRelations = relations(subtasks, ({ one }) => ({
  activity: one(activities, { fields: [subtasks.activityId], references: [activities.id] }),
}));

export const activityCommentsRelations = relations(activityComments, ({ one }) => ({
  activity: one(activities, { fields: [activityComments.activityId], references: [activities.id] }),
  user: one(users, { fields: [activityComments.userId], references: [users.id] }),
}));

export const activityApprovalsRelations = relations(activityApprovals, ({ one }) => ({
  activity: one(activities, { fields: [activityApprovals.activityId], references: [activities.id] }),
  requestedByUser: one(users, { fields: [activityApprovals.requestedBy], references: [users.id] }),
  approvedByUser: one(users, { fields: [activityApprovals.approvedBy], references: [users.id] }),
}));

export const timeTrackingRelations = relations(timeTracking, ({ one }) => ({
  activity: one(activities, { fields: [timeTracking.activityId], references: [activities.id] }),
  user: one(users, { fields: [timeTracking.userId], references: [users.id] }),
}));

export const activityAttachmentsRelations = relations(activityAttachments, ({ one }) => ({
  activity: one(activities, { fields: [activityAttachments.activityId], references: [activities.id] }),
  user: one(users, { fields: [activityAttachments.userId], references: [users.id] }),
}));
