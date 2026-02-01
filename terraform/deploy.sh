#!/bin/bash

# Deployment script for Personal Finance App Infrastructure
# Usage: ./deploy.sh [dev|prod] [plan|apply|destroy]

set -e

# Default values
ENVIRONMENT=${1:-dev}
ACTION=${2:-plan}

# Validate environment
if [[ "$ENVIRONMENT" != "dev" && "$ENVIRONMENT" != "prod" ]]; then
    echo "❌ Invalid environment. Use 'dev' or 'prod'"
    exit 1
fi

# Validate action
if [[ "$ACTION" != "plan" && "$ACTION" != "apply" && "$ACTION" != "destroy" ]]; then
    echo "❌ Invalid action. Use 'plan', 'apply', or 'destroy'"
    exit 1
fi

echo "🚀 Deploying Personal Finance App Infrastructure"
echo "Environment: $ENVIRONMENT"
echo "Action: $ACTION"
echo ""

# Check prerequisites
echo "🔍 Checking prerequisites..."

# Check AWS CLI
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI is not installed"
    exit 1
fi

# Check Terraform
if ! command -v terraform &> /dev/null; then
    echo "❌ Terraform is not installed"
    exit 1
fi

# Check AWS credentials
if ! aws sts get-caller-identity > /dev/null 2>&1; then
    echo "❌ AWS credentials not configured"
    exit 1
fi

echo "✅ Prerequisites check passed"

# Prepare Lambda package
echo "📦 Preparing Lambda package..."
cd lambda

# Install Python dependencies if they don't exist
if [ ! -d "boto3" ]; then
    echo "Installing Python dependencies..."
    pip3.14 install boto3 -t . || pip install boto3 -t .
fi

# Create Lambda package
if [ ! -f "lambda.zip" ] || [ "index.py" -nt "lambda.zip" ]; then
    echo "Creating Lambda deployment package..."
    zip -r lambda.zip . -x "*.pyc" "__pycache__/*" "*.zip"
    echo "✅ Lambda package created"
else
    echo "✅ Lambda package is up to date"
fi

cd ..

# Navigate to environment directory
cd "environments/$ENVIRONMENT"

# Initialize Terraform if needed
if [ ! -d ".terraform" ]; then
    echo "🔧 Initializing Terraform..."
    terraform init
fi

# Execute Terraform action
echo "🏗️ Executing Terraform $ACTION..."

case $ACTION in
    plan)
        terraform plan
        ;;
    apply)
        terraform apply -auto-approve
        echo ""
        echo "🎉 Deployment completed successfully!"
        echo ""
        echo "📋 Outputs:"
        terraform output
        ;;
    destroy)
        echo "⚠️  WARNING: This will destroy all infrastructure in $ENVIRONMENT environment!"
        read -p "Type 'yes' to confirm: " confirm
        if [ "$confirm" = "yes" ]; then
            # Empty S3 bucket first
            S3_BUCKET=$(terraform output -raw s3_bucket_name 2>/dev/null || echo "")
            if [ ! -z "$S3_BUCKET" ]; then
                echo "🗑️ Emptying S3 bucket: $S3_BUCKET"
                aws s3 rm "s3://$S3_BUCKET" --recursive || true
            fi
            
            terraform destroy -auto-approve
            echo "✅ Infrastructure destroyed"
        else
            echo "❌ Destruction cancelled"
            exit 1
        fi
        ;;
esac

echo ""
echo "✅ Operation completed successfully!"