variable "project_name" {
  description = "Name of the project"
  type        = string
}

variable "environment" {
  description = "Environment (dev, prod)"
  type        = string
}

variable "lambda_zip_path" {
  description = "Path to the Lambda deployment package"
  type        = string
}

variable "transactions_table_name" {
  description = "Name of the transactions DynamoDB table"
  type        = string
}

variable "transactions_table_arn" {
  description = "ARN of the transactions DynamoDB table"
  type        = string
}

variable "categories_table_name" {
  description = "Name of the categories DynamoDB table"
  type        = string
}

variable "categories_table_arn" {
  description = "ARN of the categories DynamoDB table"
  type        = string
}

variable "budgets_table_name" {
  description = "Name of the budgets DynamoDB table"
  type        = string
}

variable "budgets_table_arn" {
  description = "ARN of the budgets DynamoDB table"
  type        = string
}

variable "goals_table_name" {
  description = "Name of the goals DynamoDB table"
  type        = string
}

variable "goals_table_arn" {
  description = "ARN of the goals DynamoDB table"
  type        = string
}

variable "cors_origin" {
  description = "CORS origin for the API"
  type        = string
  default     = "*"
}