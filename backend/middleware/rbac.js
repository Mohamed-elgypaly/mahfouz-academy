// middleware/rbac.js
// ╔══════════════════════════════════════════════════════════════╗
// ║  MAHFOUZ ACADEMY — BACKEND RBAC MIDDLEWARE                  ║
// ║  Mirrors the Firestore security rules as Express guards     ║
// ╚══════════════════════════════════════════════════════════════╝

const PERMISSIONS = {
  admin: [
    'view_all_users','create_user','edit_user','delete_user',
    'change_user_role','approve_teacher',
    'view_all_teachers','edit_any_teacher','delete_teacher',
    'view_all_students','edit_any_student',
    'view_all_classes','create_class','edit_any_class',
    'cancel_any_class','delete_class',
    'view_all_reviews','delete_review','moderate_review',
    'view_analytics','view_revenue','view_platform_stats',
    'view_all_chats','send_message',
    'send_platform_notification',
    'edit_platform_settings',
  ],
  teacher: [
    'edit_own_teacher_profile',
    'view_enrolled_students',
    'view_own_classes','update_class_status','add_class_notes',
    'set_availability',
    'view_own_reviews',
    'view_own_earnings',
    'view_own_chats','send_message',
    'view_own_notifications',
  ],
  student: [
    'browse_teachers',
    'book_class','view_own_classes','cancel_own_class',
    'write_review','view_own_reviews',
    'track_progress','toggle_surah_memorized',
    'view_own_chats','send_message',
    'view_own_notifications',
    'view_own_billing',
  ],
};

/**
 * Returns true if a role has a given permission.
 */
function can(role, permission) {
  if (typeof role !== 'string' || !Object.prototype.hasOwnProperty.call(PERMISSIONS, role)) {
    return false;
  }
  return PERMISSIONS[role].includes(permission);
}

/**
 * Express middleware factory.
 * Usage: router.post('/book', verifyToken, rbac('book_class'), handler)
 */
function rbac(permission) {
  return (req, res, next) => {
    const role = req.user?.role;
    if (!can(role, permission)) {
      return res.status(403).json({
        error: `Permission denied — "${permission}" not allowed for role "${role}"`,
      });
    }
    next();
  };
}

module.exports = { rbac, can, PERMISSIONS };
