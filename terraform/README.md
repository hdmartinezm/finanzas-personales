# Terraform Infrastructure for Personal Finance App

This directory contains the Terraform infrastructure code for the Personal Finance application, providing a professional, scalable, and maintainable cloud deployment solution.

## 🏗️ Architecture Overview

The infrastructure includes:

- **DynamoDB Tables**: For storing transactions, categories, budgets, and goals
- **Lambda Functions**: Python 3.14 API handlers with proper error handling and CORS
- **API Gateway**: RESTful API with proper routing and CORS configuration
- **S3 + CloudFront**: Static website hosting with global CDN distribution
- **IAM Roles & Policies**: Least-privilege security model

## 📁 Directory Structure

```
terraform/
├── modules/                    # Reusable Terraform modules
│   ├── dynamodb/              # DynamoDB tables configuration
│   ├── lambda/                # Lambda function and IAM roles
│   ├── api_gateway/           # API Gateway configuration
│   └── s3_cloudfront/         # S3 bucket and CloudFront distribution
├── environments/              # Environment-specific configurations
│   ├── dev/                   # Development environment
│   └── prod/                  # Production environment
├── lambda/                    # Lambda function source code
│   ├── index.py              # Main handler (Python 3.14)
│   └── lambda.zip            # Deployment package (generated)
├── setup-backend.sh          # Script to create Terraform state backend
└── README.md                 # This file
```

## 🚀 Quick Start

### 1. Prerequisites

- AWS CLI configured with appropriate credentials
- Terraform >= 1.0 installed
- Python 3.14 (for local Lambda development)

### 2. Setup Terraform Backend

First, create the S3 bucket and DynamoDB table for Terraform state management:

```bash
cd terraform
./setup-backend.sh
```

This creates:
- S3 bucket: `finanzas-personales-terraform-state`
- DynamoDB table: `finanzas-personales-terraform-locks`

### 3. Deploy Development Environment

```bash
cd terraform/environments/dev
terraform init
terraform plan
terraform apply
```

### 4. Deploy Production Environment

```bash
cd terraform/environments/prod
terraform init
terraform plan -var="domain_name=your-domain.com" -var="ssl_certificate_arn=arn:aws:acm:..."
terraform apply -var="domain_name=your-domain.com" -var="ssl_certificate_arn=arn:aws:acm:..."
```

## 🔧 Configuration

### Environment Variables

The Lambda functions use these environment variables:

- `ENVIRONMENT`: Environment name (dev/prod)
- `TRANSACTIONS_TABLE`: DynamoDB transactions table name
- `CATEGORIES_TABLE`: DynamoDB categories table name
- `BUDGETS_TABLE`: DynamoDB budgets table name
- `GOALS_TABLE`: DynamoDB goals table name
- `CORS_ORIGIN`: Allowed CORS origin

### Production Configuration

For production deployment, you can specify:

- `domain_name`: Custom domain for the website
- `ssl_certificate_arn`: ACM certificate ARN for HTTPS

## 🔄 CI/CD Integration

The infrastructure integrates with GitHub Actions for automated deployments:

### Workflows

1. **Deploy Workflow** (`.github/workflows/deploy.yml`):
   - Runs tests and builds the application
   - Creates Lambda deployment package
   - Deploys infrastructure with Terraform
   - Updates website content in S3
   - Invalidates CloudFront cache

2. **Destroy Workflow** (`.github/workflows/destroy.yml`):
   - Manual workflow to destroy infrastructure
   - Requires "DESTROY" confirmation
   - Empties S3 bucket before destruction

### Required Secrets

Set these secrets in your GitHub repository:

**Development:**
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

**Production:**
- `AWS_ACCESS_KEY_ID_PROD`
- `AWS_SECRET_ACCESS_KEY_PROD`
- `DOMAIN_NAME` (optional)
- `SSL_CERTIFICATE_ARN` (optional)

## 📊 Monitoring and Logging

- **CloudWatch Logs**: Lambda and API Gateway logs with configurable retention
- **CloudWatch Metrics**: Automatic monitoring of Lambda performance and API Gateway usage
- **Cost Optimization**: Pay-per-request DynamoDB billing and appropriate CloudFront price class

## 🔒 Security Features

- **IAM Least Privilege**: Lambda functions have minimal required permissions
- **Encryption**: S3 server-side encryption and DynamoDB encryption at rest
- **CORS Configuration**: Proper CORS headers for secure frontend-backend communication
- **Public Access Block**: S3 buckets are not publicly accessible (CloudFront only)

## 🛠️ Local Development

### Lambda Function Development

```bash
cd terraform/lambda

# Install dependencies (Python 3.14)
pip3.14 install boto3 -t . || pip install boto3 -t .

# Test locally (optional)
python3.14 -c "import index; print('Lambda function loads successfully')" || python -c "import index; print('Lambda function loads successfully')"

# Create deployment package
zip -r lambda.zip . -x "*.pyc" "__pycache__/*"
```

### API Endpoints

The Lambda function provides these endpoints:

- `GET /api/v1/transactions` - List all transactions
- `POST /api/v1/transactions` - Create transaction
- `PUT /api/v1/transactions/{id}` - Update transaction
- `DELETE /api/v1/transactions/{id}` - Delete transaction
- `GET /api/v1/categories` - List all categories
- `POST /api/v1/categories` - Create category
- `GET /api/v1/budgets` - List all budgets
- `POST /api/v1/budgets` - Create budget
- `GET /api/v1/goals` - List all goals
- `POST /api/v1/goals` - Create goal

## 🔄 Updates and Maintenance

### Updating Lambda Code

1. Modify `terraform/lambda/index.py`
2. The CI/CD pipeline will automatically package and deploy changes

### Infrastructure Updates

1. Modify Terraform modules or environment configurations
2. Run `terraform plan` to review changes
3. Run `terraform apply` to apply changes
4. The CI/CD pipeline handles this automatically for main/develop branches

### Scaling Considerations

- **DynamoDB**: Uses on-demand billing, scales automatically
- **Lambda**: Concurrent execution limit can be increased if needed
- **CloudFront**: Global distribution, handles traffic spikes automatically
- **API Gateway**: Throttling limits can be adjusted per environment

## 🆘 Troubleshooting

### Common Issues

1. **Terraform State Lock**: If state is locked, check DynamoDB table for stuck locks
2. **Lambda Deployment**: Ensure the lambda.zip file is properly created
3. **CORS Issues**: Verify CORS_ORIGIN environment variable matches your domain
4. **S3 Deployment**: Ensure CloudFront invalidation completes before testing

### Useful Commands

```bash
# Check Terraform state
terraform show

# Force unlock state (use carefully)
terraform force-unlock LOCK_ID

# View outputs
terraform output

# Refresh state
terraform refresh
```

## 📈 Cost Optimization

The infrastructure is designed for cost efficiency:

- **DynamoDB**: Pay-per-request billing (no idle costs)
- **Lambda**: Pay-per-invocation with generous free tier
- **S3**: Standard storage with lifecycle policies
- **CloudFront**: Appropriate price class per environment
- **API Gateway**: Pay-per-request model

Expected monthly costs for typical usage:
- **Development**: $5-15/month
- **Production**: $20-50/month (depending on traffic)

## 🤝 Contributing

When making infrastructure changes:

1. Test in development environment first
2. Update documentation if needed
3. Follow Terraform best practices
4. Ensure backward compatibility
5. Update version tags appropriately

## 📞 Support

For infrastructure issues:
1. Check CloudWatch logs for Lambda and API Gateway
2. Verify Terraform state consistency
3. Review GitHub Actions workflow logs
4. Check AWS service health dashboard