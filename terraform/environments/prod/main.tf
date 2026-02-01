# Production Environment Configuration

terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.1"
    }
  }

  backend "s3" {
    bucket         = "finanzas-personales-terraform-state"
    key            = "prod/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "finanzas-personales-terraform-locks"
    encrypt        = true
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Environment = "prod"
      Project     = "finanzas-personales"
      ManagedBy   = "terraform"
    }
  }
}

# Local variables
locals {
  project_name = "finanzas-personales"
  environment  = "prod"
}

# DynamoDB Tables
module "dynamodb" {
  source = "../../modules/dynamodb"

  project_name = local.project_name
  environment  = local.environment
}

# Lambda Functions
module "lambda" {
  source = "../../modules/lambda"

  project_name = local.project_name
  environment  = local.environment

  lambda_zip_path = var.lambda_zip_path

  transactions_table_name = module.dynamodb.transactions_table_name
  transactions_table_arn  = module.dynamodb.transactions_table_arn
  categories_table_name   = module.dynamodb.categories_table_name
  categories_table_arn    = module.dynamodb.categories_table_arn
  budgets_table_name      = module.dynamodb.budgets_table_name
  budgets_table_arn       = module.dynamodb.budgets_table_arn
  goals_table_name        = module.dynamodb.goals_table_name
  goals_table_arn         = module.dynamodb.goals_table_arn

  cors_origin = var.domain_name != "" ? "https://${var.domain_name}" : "*"
}

# API Gateway
module "api_gateway" {
  source = "../../modules/api_gateway"

  project_name = local.project_name
  environment  = local.environment

  lambda_function_name = module.lambda.lambda_function_name
  lambda_invoke_arn    = module.lambda.lambda_invoke_arn

  cors_origin = var.domain_name != "" ? "https://${var.domain_name}" : "*"
}

# S3 and CloudFront for static website
module "s3_cloudfront" {
  source = "../../modules/s3_cloudfront"

  project_name = local.project_name
  environment  = local.environment

  # Custom domain for production
  domain_names         = var.domain_name != "" ? [var.domain_name] : []
  ssl_certificate_arn  = var.ssl_certificate_arn
}