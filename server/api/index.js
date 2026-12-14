import app from '../src/app.js';
import { validateStartupConfig } from '../src/config/environment.js';
import { connectDatabase } from '../src/database/connection.js';

let startupValidated = false;

export default async function handler(req, res) {
  try {
    if (!startupValidated) {
      validateStartupConfig();
      startupValidated = true;
    }

    const dbResult = await connectDatabase();
    if (!dbResult.connected && !req.url?.startsWith('/api/v1/health')) {
      return res.status(503).json({
        success: false,
        message: 'Database is not connected. Verify MONGODB_URI and Atlas network access.',
      });
    }

    return app(req, res);
  } catch (error) {
    console.error('Vercel serverless handler error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Server configuration error',
    });
  }
}
