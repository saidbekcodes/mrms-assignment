"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const doctor_routes_1 = __importDefault(require("./routes/doctor.routes"));
const patient_routes_1 = __importDefault(require("./routes/patient.routes"));
const diagnosis_routes_1 = __importDefault(require("./routes/diagnosis.routes"));
const error_middleware_1 = require("./middleware/error.middleware");
const app = (0, express_1.default)();
// Standard middlewares
app.use((0, cors_1.default)());
app.use(express_1.default.json());
if (process.env.NODE_ENV !== 'test') {
    app.use((0, morgan_1.default)('dev'));
}
// Routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api/doctors', doctor_routes_1.default);
app.use('/api/patients', patient_routes_1.default);
app.use('/api/diagnoses', diagnosis_routes_1.default);
// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date() });
});
// Centralized error handling middleware (must be registered last)
app.use(error_middleware_1.errorHandler);
exports.default = app;
