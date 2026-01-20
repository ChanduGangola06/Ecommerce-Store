# E-Commerce Store API - Deployment Guide

## Table of Contents

1. [Deployment Options](#deployment-options)
2. [Local Development Setup](#local-development-setup)
3. [Production Build](#production-build)
4. [Environment Configuration](#environment-configuration)
5. [Docker Deployment](#docker-deployment)
6. [Cloud Platforms](#cloud-platforms)
7. [Performance Optimization](#performance-optimization)
8. [Monitoring & Logging](#monitoring--logging)
9. [Troubleshooting](#troubleshooting)

---

## Deployment Options

### Option 1: Local/Self-Hosted
- Direct Node.js installation
- Manual process management
- Suitable for: Development, testing, small deployments

### Option 2: Docker Container
- Containerized deployment
- Environment isolation
- Suitable for: Development, staging, production

### Option 3: Cloud Platform
- Heroku, AWS, Google Cloud, Azure
- Managed infrastructure
- Suitable for: Production, scaling

### Option 4: Server (VPS/Dedicated)
- Linux server (Ubuntu, CentOS)
- Process manager (PM2, systemd)
- Suitable for: Production, full control

---

## Local Development Setup

### System Requirements

- **OS**: Windows, macOS, or Linux
- **Node.js**: v16.0.0 or higher
- **npm**: v7.0.0 or higher
- **RAM**: 512 MB minimum (1 GB recommended)
- **Disk**: 500 MB for dependencies and build

### Installation Steps

#### 1. Install Node.js and npm

**Windows:**
- Download from https://nodejs.org/
- Run installer
- Verify installation:
  ```bash
  node --version
  npm --version
  ```

**macOS:**
```bash
# Using Homebrew
brew install node
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install nodejs npm
```

#### 2. Clone Repository

```bash
git clone <repository-url>
cd ecommerce-store
```

#### 3. Install Dependencies

```bash
npm install
```

This installs:
- `express`: Web framework
- `cors`: CORS middleware
- `dotenv`: Environment variable management
- `uuid`: UUID generation
- `typescript`: TypeScript compiler
- `jest`: Testing framework
- And development dependencies

#### 4. Create Environment File

```bash
cat > .env << EOF
PORT=3000
NTH_ORDER_FOR_DISCOUNT=5
NODE_ENV=development
EOF
```

#### 5. Build Project

```bash
npm run build
```

Generates TypeScript compilation in `dist/` directory.

#### 6. Start Development Server

**Option A: With Auto-Reload (Recommended)**
```bash
npm run dev
```

**Option B: Production Build**
```bash
npm start
```

### Verification

```bash
# In another terminal
curl http://localhost:3000/health

# Expected response:
# {"status":"ok","message":"E-commerce API is running"}
```

---

## Production Build

### Build Steps

#### 1. Install Production Dependencies Only

```bash
npm install --production
```

Or with npm ci (more deterministic):

```bash
npm ci --production
```

#### 2. Build TypeScript

```bash
npm run build
```

#### 3. Verify Build

```bash
ls -la dist/
node dist/index.js
```

### Build Artifacts

```
dist/
├── index.js                 # Main application
├── types/
│   └── index.js            # Type definitions (compiled)
├── store/
│   └── Store.js            # Data persistence layer
├── services/
│   ├── CartService.js
│   ├── CheckoutService.js
│   ├── DiscountService.js
│   └── AdminService.js
└── routes/
    ├── itemRoutes.js
    ├── cartRoutes.js
    ├── checkoutRoutes.js
    └── adminRoutes.js
```

### Production Checklist

- [ ] NODE_ENV=production set
- [ ] PORT environment variable configured
- [ ] NTH_ORDER_FOR_DISCOUNT set appropriately
- [ ] Logging enabled
- [ ] Error handling configured
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Monitoring setup
- [ ] Backup strategy in place

---

## Environment Configuration

### Environment Variables

Create `.env` file in project root:

```bash
# Server Configuration
PORT=3000
NODE_ENV=production

# Discount Configuration
NTH_ORDER_FOR_DISCOUNT=5

# Optional: CORS Configuration
ALLOWED_ORIGINS=https://example.com,https://app.example.com

# Optional: Logging
LOG_LEVEL=info

# Optional: Database (future)
# DATABASE_URL=postgresql://user:password@localhost:5432/ecommerce
```

### Variable Reference

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `PORT` | number | 3000 | Server port |
| `NODE_ENV` | string | development | Environment (development/production) |
| `NTH_ORDER_FOR_DISCOUNT` | number | 5 | Every nth order gets discount |
| `ALLOWED_ORIGINS` | string | * | Comma-separated CORS origins |
| `LOG_LEVEL` | string | info | Logging level |

### Loading Environment Variables

The app automatically loads from `.env` using `dotenv`:

```typescript
// Automatic in index.ts
import dotenv from 'dotenv';
dotenv.config();

const PORT = process.env.PORT || 3000;
const nthOrderForDiscount = parseInt(
  process.env.NTH_ORDER_FOR_DISCOUNT || '5',
  10
);
```

### Environment-Specific Configuration

**Development (.env.development)**:
```
PORT=3000
NODE_ENV=development
NTH_ORDER_FOR_DISCOUNT=2
LOG_LEVEL=debug
```

**Production (.env.production)**:
```
PORT=8080
NODE_ENV=production
NTH_ORDER_FOR_DISCOUNT=5
LOG_LEVEL=info
ALLOWED_ORIGINS=https://app.example.com
```

---

## Docker Deployment

### Dockerfile

Create `Dockerfile` in project root:

```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY src ./src

# Build TypeScript
RUN npm run build

# Runtime stage
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --production

# Copy built application from builder
COPY --from=builder /app/dist ./dist

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start application
CMD ["node", "dist/index.js"]
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  api:
    build: .
    container_name: ecommerce-api
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - NODE_ENV=production
      - NTH_ORDER_FOR_DISCOUNT=5
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  # Optional: Database service (future)
  # postgres:
  #   image: postgres:15
  #   environment:
  #     POSTGRES_DB: ecommerce
  #     POSTGRES_USER: admin
  #     POSTGRES_PASSWORD: password
  #   volumes:
  #     - postgres_data:/var/lib/postgresql/data

# volumes:
#   postgres_data:
```

### Docker Build & Run

```bash
# Build image
docker build -t ecommerce-api:latest .

# Run container
docker run -p 3000:3000 \
  -e PORT=3000 \
  -e NODE_ENV=production \
  ecommerce-api:latest

# Using Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down
```

### Docker Commands Reference

```bash
# Build image
docker build -t ecommerce-api:v1.0.0 .

# Run container
docker run -d -p 3000:3000 --name api ecommerce-api:v1.0.0

# View running containers
docker ps

# View logs
docker logs api
docker logs -f api  # Follow logs

# Stop container
docker stop api

# Remove container
docker rm api

# Push to registry
docker tag ecommerce-api:latest myregistry/ecommerce-api:latest
docker push myregistry/ecommerce-api:latest
```

---

## Cloud Platforms

### Heroku Deployment

#### Prerequisites
- Heroku account
- Heroku CLI installed

#### Steps

1. **Login to Heroku**
   ```bash
   heroku login
   ```

2. **Create Heroku App**
   ```bash
   heroku create ecommerce-api
   ```

3. **Set Environment Variables**
   ```bash
   heroku config:set PORT=3000
   heroku config:set NODE_ENV=production
   heroku config:set NTH_ORDER_FOR_DISCOUNT=5
   ```

4. **Deploy**
   ```bash
   git push heroku main
   ```

5. **View Logs**
   ```bash
   heroku logs --tail
   ```

6. **Open App**
   ```bash
   heroku open
   ```

**Procfile** (create in project root):
```
web: node dist/index.js
```

### AWS Elastic Beanstalk

#### Steps

1. **Install EB CLI**
   ```bash
   pip install awsebcli
   ```

2. **Initialize**
   ```bash
   eb init -p node.js-18 ecommerce-api
   ```

3. **Create Environment**
   ```bash
   eb create production --instance-type t3.micro
   ```

4. **Deploy**
   ```bash
   eb deploy
   ```

5. **Monitor**
   ```bash
   eb status
   eb logs
   ```

### Google Cloud Run

#### Steps

1. **Setup Google Cloud CLI**
   ```bash
   gcloud init
   ```

2. **Build Docker Image**
   ```bash
   gcloud builds submit --tag gcr.io/PROJECT_ID/ecommerce-api
   ```

3. **Deploy to Cloud Run**
   ```bash
   gcloud run deploy ecommerce-api \
     --image gcr.io/PROJECT_ID/ecommerce-api \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars PORT=3000,NODE_ENV=production
   ```

### Azure App Service

#### Steps

1. **Create Resource Group**
   ```bash
   az group create --name myResourceGroup --location eastus
   ```

2. **Create App Service Plan**
   ```bash
   az appservice plan create --name myAppServicePlan \
     --resource-group myResourceGroup --sku B1 --is-linux
   ```

3. **Create Web App**
   ```bash
   az webapp create --resource-group myResourceGroup \
     --plan myAppServicePlan --name ecommerce-api \
     --runtime "NODE|18.0"
   ```

4. **Deploy**
   ```bash
   az webapp deployment source config-zip --resource-group myResourceGroup \
     --name ecommerce-api --src <path-to-zip>
   ```

---

## Performance Optimization

### 1. Enable Compression

```typescript
import compression from 'compression';

app.use(compression());
```

### 2. Connection Pooling (Future with DB)

```typescript
// When database is added
const pool = new Pool({
  max: 20,  // Maximum connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

### 3. Caching Strategy

```typescript
// Example: Cache product catalog
const productCache = new Map();

app.get('/api/items', (req, res) => {
  if (productCache.has('all')) {
    return res.json(productCache.get('all'));
  }
  
  const items = store.getItems();
  productCache.set('all', items);
  res.json(items);
});
```

### 4. Query Optimization

```typescript
// Current: O(1) lookups already optimized
const item = store.getItem(itemId);  // Direct Map access

// Future: Add indexes for complex queries
const userOrders = store.getOrdersByUser(userId);
```

### 5. Response Optimization

```typescript
// Use field selection for large responses
app.get('/api/admin/stats', (req, res) => {
  const stats = adminService.getStatistics();
  
  // Return only requested fields
  const fields = req.query.fields?.toString().split(',') || [];
  if (fields.length > 0) {
    const filtered = {};
    fields.forEach(field => {
      filtered[field] = stats[field];
    });
    return res.json(filtered);
  }
  
  res.json(stats);
});
```

---

## Monitoring & Logging

### Winston Logger Setup

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple(),
    }),
  ],
});

// Usage
logger.info('Server started', { port: PORT });
logger.error('Checkout failed', { userId, error: err.message });
```

### Request Logging with Morgan

```typescript
import morgan from 'morgan';

// Development
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Production
if (process.env.NODE_ENV === 'production') {
  app.use(morgan('combined'));
}
```

### Health Check Endpoint

```typescript
app.get('/health', (req, res) => {
  const healthcheck = {
    status: 'ok',
    timestamp: new Date(),
    uptime: process.uptime(),
    memory: {
      used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
    },
  };
  res.json(healthcheck);
});
```

### Sentry Integration

```typescript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

app.use(Sentry.Handlers.requestHandler());

// After routes
app.use(Sentry.Handlers.errorHandler());
```

---

## PM2 Process Manager

### Installation

```bash
npm install -g pm2
```

### Configuration (ecosystem.config.js)

```javascript
module.exports = {
  apps: [
    {
      name: 'ecommerce-api',
      script: './dist/index.js',
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 8080,
      },
      instances: 'max',
      exec_mode: 'cluster',
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_file: './logs/combined.log',
      time_format: 'YYYY-MM-DD HH:mm:ss Z',
      watch: false,
      ignore_watch: ['node_modules', 'dist'],
      max_memory_restart: '500M',
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
    },
  ],
};
```

### PM2 Commands

```bash
# Start application
pm2 start ecosystem.config.js

# Start in production mode
pm2 start ecosystem.config.js --env production

# Monitor processes
pm2 monit

# View logs
pm2 logs ecommerce-api

# Restart
pm2 restart ecommerce-api

# Stop
pm2 stop ecommerce-api

# Delete
pm2 delete ecommerce-api

# Startup hook (auto-start on reboot)
pm2 startup
pm2 save
```

---

## Troubleshooting

### Server Won't Start

**Error**: Port already in use

```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
PORT=3001 npm start
```

**Error**: Cannot find module

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```

### Memory Issues

```bash
# Monitor memory usage
node --max-old-space-size=512 dist/index.js

# In PM2
pm2 start ecosystem.config.js --max-memory-restart=512M
```

### Performance Issues

```bash
# Profile application
node --inspect dist/index.js

# Then open chrome://inspect in Chrome DevTools
```

### Database Connection Issues (Future)

```bash
# Test connection
node -e "require('pg').Client.prototype.connect = function() { \
  console.log('Connecting to:', this.connectionParameters.host); \
  return Promise.resolve(); \
}; \
const client = new (require('pg')).Client(); \
client.connect();"
```

---

## Health Monitoring

### Uptime Monitoring

Services:
- Uptime Robot
- New Relic
- DataDog
- PagerDuty

Example Uptime Robot setup:
```
Monitor Type: HTTP(S)
URL: https://api.example.com/health
Interval: 5 minutes
Alert Contact: your@email.com
```

### Performance Monitoring

Recommended tools:
- New Relic APM
- Datadog
- Elastic APM
- Google Cloud Monitoring

### Log Aggregation

Recommended tools:
- ELK Stack (Elasticsearch, Logstash, Kibana)
- Cloudflare Logs
- Google Cloud Logging
- AWS CloudWatch

---

## Scaling Strategy

### Phase 1: Single Instance
```
Client → [Load Balancer] → [Single Instance]
```

### Phase 2: Multiple Instances
```
Client → [Load Balancer] → [Instance 1]
                        → [Instance 2]
                        → [Instance 3]
```

### Phase 3: Database + Cache
```
Client → [Load Balancer] → [Instance 1] → [Cache Layer] → [Database]
                        → [Instance 2]
                        → [Instance 3]
```

### Phase 4: Microservices
```
Client → [API Gateway] → [Cart Service]
                      → [Order Service]
                      → [Discount Service]
                      → [User Service]
```

---

## Rollback Strategy

```bash
# Save current version
git tag -a v1.0.0 -m "Release 1.0.0"

# If new version has issues
git checkout v1.0.0
npm install
npm run build
npm start

# With Docker
docker tag ecommerce-api:v1.0.0 ecommerce-api:stable
docker run ecommerce-api:stable
```

---

**Last Updated**: January 20, 2026  
**Version**: 1.0.0
