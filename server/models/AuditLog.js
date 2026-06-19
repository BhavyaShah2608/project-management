const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    action: { type: String, required: true }, // e.g. USER_LOGIN, USER_REGISTER, PROJECT_CREATE, TASK_UPDATE
    details: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', auditLogSchema);
