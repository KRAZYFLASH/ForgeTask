-- TaskForge - Internal Company Task & Todo Manager (with Admin) [FINAL v1.0]
-- PostgreSQL Database Schema
-- Execute this script directly in your PostgreSQL database

-- =====================
-- ====== TABLES =======
-- =====================

CREATE TABLE users (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255), -- nullable if using OAuth/SSO provider
    image VARCHAR(255),
    status VARCHAR(50) DEFAULT 'ACTIVE' NOT NULL, -- ACTIVE, SUSPENDED
    system_role VARCHAR(50) DEFAULT 'USER' NOT NULL, -- USER, SYSTEM_ADMIN
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_system_role ON users(system_role);
CREATE INDEX idx_users_created_at ON users(created_at);

COMMENT ON TABLE users IS 'Users represent employees/accounts in the internal company system. system_role enables a global SYSTEM_ADMIN for IT maintenance across all workspaces.';

-- =====================

CREATE TABLE workspaces (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL, -- URL-friendly identifier
    owner_id VARCHAR(255) NOT NULL,
    plan VARCHAR(50) DEFAULT 'FREE' NOT NULL, -- FREE, PRO
    status VARCHAR(50) DEFAULT 'ACTIVE' NOT NULL, -- ACTIVE, ARCHIVED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_by VARCHAR(255), -- FK -> users.id (who last changed workspace settings/name)
    CONSTRAINT fk_workspace_owner FOREIGN KEY (owner_id) REFERENCES users(id),
    CONSTRAINT fk_workspace_updater FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_workspaces_slug ON workspaces(slug);
CREATE INDEX idx_workspaces_owner_id ON workspaces(owner_id);
CREATE INDEX idx_workspaces_status ON workspaces(status);
CREATE INDEX idx_workspaces_created_at ON workspaces(created_at);

COMMENT ON TABLE workspaces IS 'Workspaces are the isolation boundary (multi-tenant inside one company). Example: IT-OPS, FINANCE, HR. Each workspace has its own members, projects, labels.';

-- =====================

CREATE TABLE workspace_members (
    id VARCHAR(255) PRIMARY KEY,
    workspace_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'MEMBER' NOT NULL, -- OWNER, MEMBER, VIEWER
    status VARCHAR(50) DEFAULT 'ACTIVE' NOT NULL, -- ACTIVE, REMOVED
    joined_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    removed_at TIMESTAMP,
    removed_by VARCHAR(255), -- FK -> users.id
    CONSTRAINT fk_member_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    CONSTRAINT fk_member_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_member_remover FOREIGN KEY (removed_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT uk_workspace_user UNIQUE (workspace_id, user_id)
);

CREATE INDEX idx_workspace_members_workspace_id ON workspace_members(workspace_id);
CREATE INDEX idx_workspace_members_user_id ON workspace_members(user_id);
CREATE INDEX idx_workspace_members_role ON workspace_members(role);
CREATE INDEX idx_workspace_members_status ON workspace_members(status);
CREATE INDEX idx_workspace_members_created_at ON workspace_members(created_at);

-- =====================

CREATE TABLE workspace_invites (
    id VARCHAR(255) PRIMARY KEY,
    workspace_id VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL, -- Invite target (may not have an account yet)
    role VARCHAR(50) DEFAULT 'MEMBER' NOT NULL, -- OWNER, MEMBER, VIEWER
    token VARCHAR(255) UNIQUE NOT NULL, -- Invite token used for acceptance
    status VARCHAR(50) DEFAULT 'PENDING' NOT NULL, -- PENDING, ACCEPTED, REVOKED, EXPIRED
    expires_at TIMESTAMP NOT NULL,
    invited_by VARCHAR(255) NOT NULL, -- FK -> users.id
    accepted_by VARCHAR(255), -- FK -> users.id (set when accepted)
    accepted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_invite_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    CONSTRAINT fk_invite_inviter FOREIGN KEY (invited_by) REFERENCES users(id),
    CONSTRAINT fk_invite_acceptor FOREIGN KEY (accepted_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT uk_workspace_invite_email UNIQUE (workspace_id, email)
);

CREATE INDEX idx_workspace_invites_workspace_id ON workspace_invites(workspace_id);
CREATE INDEX idx_workspace_invites_email ON workspace_invites(email);
CREATE INDEX idx_workspace_invites_status ON workspace_invites(status);
CREATE INDEX idx_workspace_invites_expires_at ON workspace_invites(expires_at);
CREATE INDEX idx_workspace_invites_invited_by ON workspace_invites(invited_by);

COMMENT ON TABLE workspace_invites IS 'Clean admin invite flow: Invite can be sent to an email not yet registered. Token + expires_at supports secure acceptance. On acceptance: create workspace_members row (ACTIVE), mark invite ACCEPTED.';

-- =====================

CREATE TABLE workspace_settings (
    id VARCHAR(255) PRIMARY KEY,
    workspace_id VARCHAR(255) UNIQUE NOT NULL,
    settings JSONB, -- Workspace-level config: policies, defaults, SLA rules, etc.
    updated_by VARCHAR(255), -- FK -> users.id
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_settings_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    CONSTRAINT fk_settings_updater FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_workspace_settings_workspace_id ON workspace_settings(workspace_id);
CREATE INDEX idx_workspace_settings_updated_at ON workspace_settings(updated_at);

-- =====================

CREATE TABLE projects (
    id VARCHAR(255) PRIMARY KEY,
    workspace_id VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    visibility VARCHAR(50) DEFAULT 'WORKSPACE' NOT NULL, -- WORKSPACE, PRIVATE
    is_archived BOOLEAN DEFAULT FALSE NOT NULL,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_project_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    CONSTRAINT fk_project_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_project_updater FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT uk_workspace_project_name UNIQUE (workspace_id, name)
);

CREATE INDEX idx_projects_workspace_id ON projects(workspace_id);
CREATE INDEX idx_projects_is_archived ON projects(is_archived);
CREATE INDEX idx_projects_created_at ON projects(created_at);

-- =====================

CREATE TABLE tasks (
    id VARCHAR(255) PRIMARY KEY,
    project_id VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'TODO' NOT NULL, -- BACKLOG, TODO, IN_PROGRESS, BLOCKED, DONE
    priority VARCHAR(50) DEFAULT 'MEDIUM' NOT NULL, -- LOW, MEDIUM, HIGH, CRITICAL
    due_at TIMESTAMP,
    start_at TIMESTAMP,
    reminder_at TIMESTAMP,
    completed_at TIMESTAMP,
    deleted_at TIMESTAMP, -- Soft delete
    estimate_minutes INTEGER DEFAULT 0 NOT NULL,
    position INTEGER DEFAULT 0 NOT NULL, -- Ordering within a status column (Kanban)
    reporter_id VARCHAR(255) NOT NULL, -- FK -> users.id (creator/reporter)
    assignee_id VARCHAR(255), -- FK -> users.id (nullable)
    updated_by VARCHAR(255), -- FK -> users.id (last editor)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_task_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    CONSTRAINT fk_task_reporter FOREIGN KEY (reporter_id) REFERENCES users(id),
    CONSTRAINT fk_task_assignee FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_task_updater FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);
CREATE INDEX idx_tasks_due_at ON tasks(due_at);
CREATE INDEX idx_tasks_reminder_at ON tasks(reminder_at);
CREATE INDEX idx_tasks_deleted_at ON tasks(deleted_at);
CREATE INDEX idx_tasks_assignee_id ON tasks(assignee_id);
CREATE INDEX idx_tasks_reporter_id ON tasks(reporter_id);
CREATE INDEX idx_tasks_board_query ON tasks(project_id, status, position); -- Fast board queries
CREATE INDEX idx_tasks_created_at ON tasks(created_at);

COMMENT ON TABLE tasks IS 'Core entity. Supports: Kanban ordering via (status, position), due_at for overdue analytics, reminder_at for scheduled notifications, reporter/assignee for accountability, deleted_at for soft delete';

-- =====================

CREATE TABLE task_labels (
    id VARCHAR(255) PRIMARY KEY,
    workspace_id VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    color VARCHAR(50) DEFAULT '#999999' NOT NULL, -- Hex color string
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_label_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    CONSTRAINT fk_label_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_label_updater FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT uk_workspace_label_name UNIQUE (workspace_id, name)
);

CREATE INDEX idx_task_labels_workspace_id ON task_labels(workspace_id);
CREATE INDEX idx_task_labels_name ON task_labels(name);

-- =====================

CREATE TABLE task_label_links (
    id VARCHAR(255) PRIMARY KEY,
    task_id VARCHAR(255) NOT NULL,
    label_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_link_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_link_label FOREIGN KEY (label_id) REFERENCES task_labels(id) ON DELETE CASCADE,
    CONSTRAINT uk_task_label UNIQUE (task_id, label_id)
);

CREATE INDEX idx_task_label_links_task_id ON task_label_links(task_id);
CREATE INDEX idx_task_label_links_label_id ON task_label_links(label_id);

-- =====================

CREATE TABLE task_comments (
    id VARCHAR(255) PRIMARY KEY,
    task_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_comment_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_comment_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_task_comments_task_id ON task_comments(task_id);
CREATE INDEX idx_task_comments_user_id ON task_comments(user_id);
CREATE INDEX idx_task_comments_created_at ON task_comments(created_at);

-- =====================

CREATE TABLE task_activities (
    id VARCHAR(255) PRIMARY KEY,
    task_id VARCHAR(255) NOT NULL,
    actor_id VARCHAR(255) NOT NULL, -- FK -> users.id
    action VARCHAR(100) NOT NULL, -- CREATED, UPDATED, STATUS_CHANGED, ASSIGNED, UNASSIGNED, PRIORITY_CHANGED, DUE_CHANGED, COMMENTED, COMPLETED, REOPENED
    meta JSONB, -- Before/after diff snapshot or contextual payload
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_activity_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_activity_actor FOREIGN KEY (actor_id) REFERENCES users(id)
);

CREATE INDEX idx_task_activities_task_id ON task_activities(task_id);
CREATE INDEX idx_task_activities_actor_id ON task_activities(actor_id);
CREATE INDEX idx_task_activities_action ON task_activities(action);
CREATE INDEX idx_task_activities_created_at ON task_activities(created_at);

-- =====================

CREATE TABLE workspace_audit_logs (
    id VARCHAR(255) PRIMARY KEY,
    workspace_id VARCHAR(255) NOT NULL,
    actor_id VARCHAR(255) NOT NULL, -- FK -> users.id
    action VARCHAR(100) NOT NULL, -- INVITE_SENT, INVITE_REVOKED, INVITE_ACCEPTED, ROLE_CHANGED, MEMBER_REMOVED, OWNER_CHANGED, PROJECT_CREATED, PROJECT_ARCHIVED, LABEL_CREATED, LABEL_UPDATED, WORKSPACE_RENAMED, SETTINGS_UPDATED
    meta JSONB, -- Context payload: targetUserId, projectId, old/new role, email, etc.
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_wa_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE CASCADE,
    CONSTRAINT fk_wa_actor FOREIGN KEY (actor_id) REFERENCES users(id)
);

CREATE INDEX idx_workspace_audit_logs_workspace_id ON workspace_audit_logs(workspace_id);
CREATE INDEX idx_workspace_audit_logs_actor_id ON workspace_audit_logs(actor_id);
CREATE INDEX idx_workspace_audit_logs_action ON workspace_audit_logs(action);
CREATE INDEX idx_workspace_audit_logs_created_at ON workspace_audit_logs(created_at);

COMMENT ON TABLE workspace_audit_logs IS 'Admin actions not tied to a single task: invite/revoke/accept, role changes, member removal, owner change, workspace rename/settings updates, project create/archive, label CRUD. Keeps admin auditing separate from task_activities.';

-- =====================

CREATE TABLE notifications (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    workspace_id VARCHAR(255), -- FK -> workspaces.id (nullable for system-wide notifications)
    type VARCHAR(50) NOT NULL, -- TASK_ASSIGNED, TASK_REMINDER, TASK_UPDATED, MENTION
    title VARCHAR(255) NOT NULL,
    body TEXT,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    read_at TIMESTAMP,
    metadata JSONB, -- Context: taskId, workspaceId, deep link, etc
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_notification_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE SET NULL
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_workspace_id ON notifications(workspace_id);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_user_workspace_read ON notifications(user_id, workspace_id, is_read);
CREATE INDEX idx_notifications_user_type ON notifications(user_id, type);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- =====================
-- ===== TRIGGERS ======
-- =====================

-- Auto-update updated_at timestamp trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workspaces_updated_at BEFORE UPDATE ON workspaces FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workspace_members_updated_at BEFORE UPDATE ON workspace_members FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workspace_invites_updated_at BEFORE UPDATE ON workspace_invites FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workspace_settings_updated_at BEFORE UPDATE ON workspace_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_task_labels_updated_at BEFORE UPDATE ON task_labels FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_task_comments_updated_at BEFORE UPDATE ON task_comments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_notifications_updated_at BEFORE UPDATE ON notifications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================
-- ==== SAMPLE DATA ====
-- =====================
-- Uncomment below if you want to insert sample data for testing

/*
-- Sample User
INSERT INTO users (id, name, email, password_hash, system_role) VALUES
('u1', 'Admin User', 'admin@company.com', '$2a$10$sample_hash', 'SYSTEM_ADMIN'),
('u2', 'John Doe', 'john@company.com', '$2a$10$sample_hash', 'USER'),
('u3', 'Jane Smith', 'jane@company.com', '$2a$10$sample_hash', 'USER');

-- Sample Workspace
INSERT INTO workspaces (id, name, slug, owner_id) VALUES
('w1', 'IT Operations', 'it-ops', 'u1'),
('w2', 'Finance Team', 'finance', 'u2');

-- Sample Workspace Members
INSERT INTO workspace_members (id, workspace_id, user_id, role, joined_at) VALUES
('wm1', 'w1', 'u1', 'OWNER', CURRENT_TIMESTAMP),
('wm2', 'w1', 'u2', 'MEMBER', CURRENT_TIMESTAMP),
('wm3', 'w2', 'u2', 'OWNER', CURRENT_TIMESTAMP);

-- Sample Project
INSERT INTO projects (id, workspace_id, name, description, created_by) VALUES
('p1', 'w1', 'Server Migration', 'Migrate all servers to new data center', 'u1'),
('p2', 'w2', 'Q1 Budget Review', 'Review and approve Q1 budget', 'u2');

-- Sample Task
INSERT INTO tasks (id, project_id, title, description, status, priority, reporter_id, assignee_id) VALUES
('t1', 'p1', 'Audit current server inventory', 'Document all servers and their configurations', 'TODO', 'HIGH', 'u1', 'u2'),
('t2', 'p1', 'Plan migration schedule', 'Create detailed migration timeline', 'IN_PROGRESS', 'CRITICAL', 'u1', 'u2'),
('t3', 'p2', 'Collect department budgets', 'Gather budget proposals from all departments', 'TODO', 'MEDIUM', 'u2', 'u3');

-- Sample Labels
INSERT INTO task_labels (id, workspace_id, name, color, created_by) VALUES
('l1', 'w1', 'urgent', '#FF0000', 'u1'),
('l2', 'w1', 'infrastructure', '#0000FF', 'u1'),
('l3', 'w2', 'financial', '#00FF00', 'u2');
*/
