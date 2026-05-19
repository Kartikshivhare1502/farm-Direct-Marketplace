# Environment Configuration Guide

This document describes all environment variables required for the FarmDirect application.

## Backend Environment Variables

Create a `.env` file in the `backend/` directory with the following variables:

### Required Variables

```env
# Database Configuration
MONGO_URI=mongodb://localhost:27017/farmdirect
# MongoDB connection string. For production, use MongoDB Atlas or your hosted instance.

# JWT Configuration
JWT_SECRET=your-secret-key-change-in-production
# Secret key for JWT token generation. MUST be changed in production!
# Generate a strong random string (at least 32 characters).
```

### Optional Variables

```env
# Server Configuration
PORT=3000
# Port number for the backend server. Default: 3000

NODE_ENV=development
# Environment mode: development, production, or test. Default: development

FRONTEND_URL=http://localhost:5173
# Frontend URL for CORS configuration. Default: http://localhost:5173
# Update this to your production frontend URL when deploying

# JWT Configuration
JWT_EXPIRES_IN=7d
# JWT token expiration time. Default: 7d (7 days)
# Examples: 1h, 24h, 7d, 30d
```

### Example .env file

See `backend/.env.example` for a complete example configuration.

## Frontend Environment Variables

Create a `.env` file in the `frontend/` directory with the following variables:

### Required Variables

```env
# API Configuration
VITE_API_URL=http://localhost:3000/api
# Backend API base URL. Update this for production deployment.
```

### Example .env file

See `frontend/.env.example` for a complete example configuration.

## Production Deployment

### Backend

1. Set `NODE_ENV=production`
2. Use a strong, unique `JWT_SECRET` (generate with: `openssl rand -base64 32`)
3. Use a production MongoDB instance (e.g., MongoDB Atlas)
4. Ensure `MONGO_URI` points to your production database
5. Consider using environment-specific secrets management (AWS Secrets Manager, etc.)

### Frontend

1. Update `VITE_API_URL` to point to your production backend API
2. Ensure the backend URL is accessible from the frontend deployment

## Security Best Practices

1. **Never commit `.env` files to version control**

   - `.env` files are already in `.gitignore`
   - Only commit `.env.example` files

2. **Use strong JWT secrets**

   - Minimum 32 characters
   - Use random, cryptographically secure strings
   - Rotate secrets periodically

3. **Database security**

   - Use authentication for MongoDB
   - Restrict database access by IP
   - Use SSL/TLS for database connections in production

4. **Environment-specific configurations**
   - Use different databases for development, staging, and production
   - Never use production credentials in development

## Validation

The backend automatically validates required environment variables on startup:

- If required variables are missing, the server will not start
- A clear error message will indicate which variables are missing
- Warnings are shown for insecure configurations (e.g., default JWT secret in production)

## Troubleshooting

### "Missing required environment variables" error

1. Check that your `.env` file exists in the correct directory
2. Verify all required variables are set
3. Ensure there are no typos in variable names
4. Check that the `.env` file is properly formatted (no extra spaces, quotes, etc.)

### Frontend can't connect to backend

1. Verify `VITE_API_URL` is set correctly
2. Ensure the backend server is running
3. Check for CORS issues (backend should allow frontend origin)
4. Verify the URL includes `/api` at the end

### JWT authentication issues

1. Ensure `JWT_SECRET` is the same across all backend instances
2. Check that `JWT_EXPIRES_IN` is set to a reasonable value
3. Verify tokens are being sent in the `Authorization` header
