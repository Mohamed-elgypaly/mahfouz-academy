// src/services/rbac.js
// ╔══════════════════════════════════════════════════════════════════════╗
// ║       MAHFOUZ ACADEMY — FRONTEND RBAC (Role-Based Access Control)  ║
// ║  Mirrors firestore.rules on the client side for fast UI decisions. ║
// ╚══════════════════════════════════════════════════════════════════════╝

/**
 * PERMISSION MAP
 * Each role has a flat list of capability strings.
 * Use `rbac.can('book_class')` anywhere in the app.
 */
const PERMISSION_MAP = {
  admin: [
    // Users
    'view_all_users', 'create_user', 'edit_user', 'delete_user',
    'change_user_role', 'approve_teacher',
    // Teachers
    'view_all_teachers', 'edit_any_teacher', 'delete_teacher',
    // Students
    'view_all_students', 'edit_any_student',
    // Classes
    'view_all_classes', 'create_class', 'edit_any_class',
    'cancel_any_class', 'delete_class',
    // Reviews
    'view_all_reviews', 'delete_review', 'moderate_review',
    // Analytics (admin only)
    'view_analytics', 'view_revenue', 'view_platform_stats',
    // Messaging
    'view_all_chats', 'send_message',
    // Notifications
    'send_platform_notification',
    // Settings
    'edit_platform_settings',
  ],

  teacher: [
    // Own profile
    'edit_own_teacher_profile',
    // Students (enrolled in their classes only)
    'view_enrolled_students',
    // Classes
    'view_own_classes', 'update_class_status', 'add_class_notes',
    'set_availability',
    // Reviews (read reviews about themselves)
    'view_own_reviews',
    // Earnings (own only)
    'view_own_earnings',
    // Messaging
    'view_own_chats', 'send_message',
    // Notifications
    'view_own_notifications',
  ],

  student: [
    // Teachers
    'browse_teachers',
    // Classes
    'book_class', 'view_own_classes', 'cancel_own_class',
    // Reviews
    'write_review', 'view_own_reviews',
    // Progress
    'track_progress', 'toggle_surah_memorized',
    // Messaging
    'view_own_chats', 'send_message',
    // Notifications
    'view_own_notifications',
    // Billing
    'view_own_billing',
  ],
};

class RBACService {
  constructor() {
    this._role = null;
    this._uid  = null;
  }

  /** Call this after a successful login */
  setContext(uid, role) {
    this._uid  = uid;
    this._role = role;
    console.log(`🔐 RBAC context set → uid:${uid} role:${role}`);
  }

  get role()  { return this._role; }
  get uid()   { return this._uid; }

  get isAdmin()   { return this._role === 'admin'; }
  get isTeacher() { return this._role === 'teacher'; }
  get isStudent() { return this._role === 'student'; }

  /** Returns true if the current user has the given permission */
  can(permission) {
    if (!this._role) return false;
    const perms = PERMISSION_MAP[this._role] || [];
    return perms.includes(permission);
  }

  /** Throws if the user doesn't have the permission */
  require(permission) {
    if (!this.can(permission)) {
      throw new Error(`🔴 RBAC: Permission denied — "${permission}" not allowed for role "${this._role}"`);
    }
  }

  /** Returns all permissions for the current role */
  getAllPermissions() {
    return PERMISSION_MAP[this._role] || [];
  }

  /** Conditionally renders an element based on a permission */
  showIf(permission, elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.style.display = this.can(permission) ? '' : 'none';
  }

  /** Load role from stored user session (call on app init) */
  initFromSession() {
    const stored = localStorage.getItem('mahfouz_user');
    if (stored) {
      try {
        const user = JSON.parse(stored);
        this.setContext(user.uid, user.role || 'student');
      } catch {
        console.warn('RBAC: Could not parse stored user');
      }
    }
  }
}

export const rbac = new RBACService();
window.rbac = rbac;
