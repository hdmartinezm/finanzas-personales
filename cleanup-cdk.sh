#!/bin/bash

# Cleanup script for CDK resources
# This script helps identify and clean up any remaining CDK resources

set -e

echo "🧹 CDK Cleanup Script"
echo "This script will help identify and clean up CDK resources"
echo ""

# Check if CDK is installed
if ! command -v cdk &> /dev/null; then
    echo "ℹ️  CDK is not installed, which is expected after migration to Terraform"
    echo "✅ No CDK cleanup needed"
    exit 0
fi

echo "🔍 Checking for CDK stacks..."

# List CDK stacks
STACKS=$(cdk list 2>/dev/null || echo "")

if [ -z "$STACKS" ]; then
    echo "✅ No CDK stacks found"
else
    echo "⚠️  Found CDK stacks:"
    echo "$STACKS"
    echo ""
    
    read -p "Do you want to destroy these CDK stacks? (y/N): " confirm
    if [[ $confirm =~ ^[Yy]$ ]]; then
        echo "🗑️ Destroying CDK stacks..."
        cdk destroy --all --force
        echo "✅ CDK stacks destroyed"
    else
        echo "ℹ️  CDK stacks left intact"
    fi
fi

echo ""
echo "🔍 Checking for CDK-related files..."

# Check for CDK files
CDK_FILES=(
    "cdk.json"
    "infrastructure/"
    "cdk.out/"
    ".cdk.staging/"
)

for file in "${CDK_FILES[@]}"; do
    if [ -e "$file" ]; then
        echo "📁 Found: $file"
        read -p "Remove $file? (y/N): " confirm
        if [[ $confirm =~ ^[Yy]$ ]]; then
            rm -rf "$file"
            echo "✅ Removed: $file"
        fi
    fi
done

echo ""
echo "🔍 Checking for CDK dependencies in package.json..."

if [ -f "package.json" ]; then
    CDK_DEPS=$(grep -E '"@?aws-cdk|aws-sdk"' package.json || echo "")
    if [ ! -z "$CDK_DEPS" ]; then
        echo "📦 Found CDK dependencies:"
        echo "$CDK_DEPS"
        echo ""
        read -p "Remove CDK dependencies from package.json? (y/N): " confirm
        if [[ $confirm =~ ^[Yy]$ ]]; then
            # Create backup
            cp package.json package.json.backup
            
            # Remove CDK dependencies (this is a simple approach)
            echo "ℹ️  Please manually remove CDK dependencies from package.json"
            echo "ℹ️  A backup has been created as package.json.backup"
        fi
    else
        echo "✅ No CDK dependencies found in package.json"
    fi
fi

echo ""
echo "🔍 Checking AWS resources with CDK tags..."

# Check for resources with CDK tags
echo "Checking for AWS resources created by CDK..."

# CloudFormation stacks
CF_STACKS=$(aws cloudformation list-stacks --stack-status-filter CREATE_COMPLETE UPDATE_COMPLETE --query 'StackSummaries[?contains(StackName, `CDK`) || contains(StackName, `cdk`)].StackName' --output text 2>/dev/null || echo "")

if [ ! -z "$CF_STACKS" ]; then
    echo "⚠️  Found CloudFormation stacks that might be CDK-related:"
    echo "$CF_STACKS"
    echo ""
    echo "ℹ️  Please review these stacks manually and delete if they're CDK-related"
    echo "ℹ️  Command: aws cloudformation delete-stack --stack-name STACK_NAME"
fi

echo ""
echo "✅ CDK cleanup check completed!"
echo ""
echo "📋 Summary:"
echo "- Terraform infrastructure is now the primary deployment method"
echo "- CDK resources have been identified and can be cleaned up"
echo "- GitHub Actions workflows have been updated for Terraform"
echo "- Application now uses environment variables for API configuration"
echo "- Lambda functions now use Python 3.14 (latest version)"
echo ""
echo "🚀 Next steps:"
echo "1. Run: cd terraform && ./setup-backend.sh"
echo "2. Run: cd terraform && ./deploy.sh dev plan"
echo "3. Run: cd terraform && ./deploy.sh dev apply"
echo "4. Test the application with the new infrastructure"
echo "5. Deploy to production when ready"