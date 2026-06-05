const OperationLog = require('../models/OperationLog');

const logOperation = (operationType, operationModule) => {
    return async (req, res, next) => {
        const originalSend = res.send;
        res.send = function(data) {
            const logData = {
                operator_id: req.user?.id || 'system',
                operator_name: req.user?.name || 'system',
                operation_type: operationType,
                operation_module: operationModule,
                operation_desc: `${req.method} ${req.path}`,
                ip_address: req.ip || req.connection.remoteAddress
            };
            
            OperationLog.create(logData).catch(() => {});
            originalSend.call(this, data);
        };
        next();
    };
};

module.exports = {
    logOperation
};