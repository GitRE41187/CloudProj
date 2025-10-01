# Deployment Guide

This guide covers deploying the AI Chat Application to production environments.

## Production Checklist

### Backend Deployment

#### 1. Environment Configuration

Create production environment variables:

```env
# Production Backend .env
NODE_ENV=production
PORT=3000

# Database Configuration
DB_HOST=your-production-db-host
DB_USER=your-production-db-user
DB_PASS=your-secure-production-password
DB_NAME=ai_chat_app_prod
DB_PORT=3306

# Azure AI Foundry Configuration
FOUNDRY_ENDPOINT=https://your-production-endpoint.openai.azure.com/v1/projects/your_project_id/agents/your_agent_id/invoke
FOUNDRY_API_KEY=your-production-api-key

# JWT Configuration (CHANGE THIS!)
JWT_SECRET=your-very-secure-production-jwt-secret-key
JWT_EXPIRES_IN=24h

# CORS Configuration
CORS_ORIGIN=https://your-frontend-domain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### 2. Database Setup

```bash
# Create production database
mysql -u root -p -e "CREATE DATABASE ai_chat_app_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Run setup script
cd backend
NODE_ENV=production node scripts/setup-database.js
```

#### 3. Security Considerations

- Use strong, unique JWT secrets
- Enable SSL/TLS certificates
- Configure proper CORS origins
- Use environment-specific API keys
- Enable database SSL connections
- Set up proper firewall rules

#### 4. Process Management

Use PM2 for production process management:

```bash
# Install PM2
npm install -g pm2

# Create PM2 ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'ai-chat-backend',
    script: 'src/server.js',
    cwd: './backend',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
EOF

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Frontend Deployment

#### 1. Build for Production

```bash
cd frontend

# Create production build
npx expo build:web

# Or for mobile apps
npx expo build:android
npx expo build:ios
```

#### 2. Environment Configuration

```env
# Production Frontend .env
API_URL=https://your-backend-api.com/api
APP_NAME=AI Chat App
APP_VERSION=1.0.0
DEBUG_MODE=false
```

#### 3. Web Deployment

Deploy the web build to your hosting provider:

```bash
# Copy build files to your web server
cp -r web-build/* /var/www/html/

# Configure nginx/apache to serve the static files
```

#### 4. Mobile App Deployment

- **Android**: Upload APK to Google Play Store
- **iOS**: Upload to App Store Connect

## Cloud Deployment Options

### Azure Deployment

#### Backend (Azure App Service)

1. Create Azure App Service
2. Configure environment variables
3. Deploy via Git or ZIP
4. Set up Azure Database for MySQL
5. Configure Application Insights

#### Frontend (Azure Static Web Apps)

1. Create Azure Static Web App
2. Connect to your repository
3. Configure build settings
4. Deploy automatically

### AWS Deployment

#### Backend (AWS Elastic Beanstalk)

1. Create Elastic Beanstalk application
2. Upload backend code
3. Configure environment variables
4. Set up RDS MySQL database
5. Configure load balancer

#### Frontend (AWS S3 + CloudFront)

1. Create S3 bucket for static hosting
2. Upload frontend build
3. Configure CloudFront distribution
4. Set up custom domain

### Google Cloud Deployment

#### Backend (Cloud Run)

1. Create Cloud Run service
2. Deploy containerized backend
3. Set up Cloud SQL MySQL
4. Configure environment variables

#### Frontend (Firebase Hosting)

1. Initialize Firebase project
2. Deploy to Firebase Hosting
3. Configure custom domain

## Docker Deployment

### Backend Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=mysql
      - DB_USER=root
      - DB_PASS=password
      - DB_NAME=ai_chat_app
    depends_on:
      - mysql

  mysql:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=password
      - MYSQL_DATABASE=ai_chat_app
    volumes:
      - mysql_data:/var/lib/mysql
    ports:
      - "3306:3306"

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mysql_data:
```

## Monitoring and Logging

### Application Monitoring

1. **Health Checks**: Implement health endpoints
2. **Metrics**: Set up application metrics
3. **Alerts**: Configure monitoring alerts
4. **Logging**: Centralized logging system

### Database Monitoring

1. **Performance**: Monitor query performance
2. **Connections**: Track database connections
3. **Backups**: Automated backup strategy
4. **Scaling**: Monitor for scaling needs

## Security Best Practices

### API Security

- Use HTTPS everywhere
- Implement rate limiting
- Validate all inputs
- Sanitize outputs
- Use secure headers

### Database Security

- Enable SSL connections
- Use strong passwords
- Regular security updates
- Access control
- Backup encryption

### Authentication

- Strong JWT secrets
- Token expiration
- Refresh token rotation
- Secure token storage

## Performance Optimization

### Backend Optimization

- Enable compression
- Use connection pooling
- Implement caching
- Optimize database queries
- Load balancing

### Frontend Optimization

- Code splitting
- Image optimization
- Caching strategies
- Bundle optimization
- CDN usage

## Backup and Recovery

### Database Backups

```bash
# Daily backup script
#!/bin/bash
mysqldump -u root -p ai_chat_app_prod > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Application Backups

- Version control
- Configuration backups
- Environment backups
- Disaster recovery plan

## Scaling Considerations

### Horizontal Scaling

- Load balancers
- Multiple app instances
- Database replication
- CDN implementation

### Vertical Scaling

- Increase server resources
- Database optimization
- Caching layers
- Performance tuning

## Maintenance

### Regular Tasks

- Security updates
- Dependency updates
- Performance monitoring
- Log rotation
- Backup verification

### Monitoring

- Application health
- Database performance
- User metrics
- Error tracking
- Uptime monitoring

## Troubleshooting

### Common Issues

1. **Database Connection**: Check credentials and network
2. **API Errors**: Review logs and configuration
3. **Performance**: Monitor resources and queries
4. **Security**: Audit access and permissions

### Support

- Error logging
- User feedback
- Performance metrics
- Health checks
- Alert systems
