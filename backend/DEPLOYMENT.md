# Deployment Notes

## File Upload Storage

### Current Implementation

The application currently uses local filesystem storage for uploaded product images via Multer. Files are stored in the `uploads/products/` directory.

### Production Considerations

**⚠️ Important: Ephemeral Storage Issue**

Platforms like Render, Heroku, and other PaaS providers use **ephemeral storage**, meaning:

- Files uploaded to the filesystem are **temporary**
- Files will be **lost** when the service restarts, redeploys, or scales
- This is **not suitable for production** use

### Recommended Solution: Cloud Storage

For production deployments, integrate cloud storage services:

#### Option 1: AWS S3 (Recommended)

- Install: `npm install @aws-sdk/client-s3 multer-s3`
- Pros: Reliable, scalable, cost-effective
- Setup: Configure AWS credentials and S3 bucket

#### Option 2: Cloudinary

- Install: `npm install cloudinary multer-storage-cloudinary`
- Pros: Image optimization, transformations, CDN
- Setup: Sign up for Cloudinary account

#### Option 3: Google Cloud Storage

- Install: `npm install @google-cloud/storage multer-cloud-storage`
- Pros: Integration with Google Cloud ecosystem
- Setup: Configure GCP credentials

### Migration Steps

1. Choose a cloud storage provider
2. Install required packages
3. Update `backend/src/middlewares/upload.ts` to use cloud storage
4. Update `backend/src/controllers/productController.ts` to handle cloud URLs
5. Set environment variables for cloud storage credentials
6. Test thoroughly before deploying

### Temporary Workaround

For development/testing on Render:

- The `ensureDirectories` utility creates upload directories on startup
- Files will work until the next restart
- **Not recommended for production use**

### Environment Variables Needed (Example for S3)

```env
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name
```

## Current Error

The error you're seeing:

```
ENOENT: no such file or directory, open 'uploads/products/images-xxx.jpeg'
```

This occurs because:

1. Files were uploaded during a previous session
2. The service restarted (Render does this automatically)
3. The ephemeral filesystem was cleared
4. Database still references the old file paths
5. Requests for those files fail

**Solution**: Implement cloud storage as described above.
