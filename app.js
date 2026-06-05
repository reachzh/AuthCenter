const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const appRoutes = require('./routes/applications');
const permissionGroupRoutes = require('./routes/permissionGroups');
const permissionRoutes = require('./routes/permissions');
const operationLogRoutes = require('./routes/operationLogs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/applications', appRoutes);
app.use('/api/permission-groups', permissionGroupRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/operation-logs', operationLogRoutes);

app.get('/', (req, res) => {
    res.json({ message: '认证中心平台 API', version: '1.0.0' });
});

app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
});