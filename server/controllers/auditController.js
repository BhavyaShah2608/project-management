const AuditLog = require('../models/AuditLog');

// @route  GET /api/audit-logs
// @desc   Get recent audit logs
// @access Private
const getAuditLogs = async (req, res) => {
    try {
        const logs = await AuditLog.find({})
            .populate('user', 'name email')
            .sort({ createdAt: -1 })
            .limit(100);

        res.json({ success: true, count: logs.length, data: logs });
    } catch (error) {
        console.error('GET AUDIT LOGS ERROR:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getAuditLogs };
