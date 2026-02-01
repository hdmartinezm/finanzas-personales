# DynamoDB Tables for Personal Finance App

# Transactions Table
resource "aws_dynamodb_table" "transactions" {
  name           = "${var.project_name}-${var.environment}-transactions"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "transactionId"

  attribute {
    name = "transactionId"
    type = "S"
  }

  attribute {
    name = "date"
    type = "S"
  }

  attribute {
    name = "type"
    type = "S"
  }

  global_secondary_index {
    name               = "DateIndex"
    hash_key           = "type"
    range_key          = "date"
    projection_type    = "ALL"
  }

  tags = {
    Name        = "${var.project_name}-${var.environment}-transactions"
    Environment = var.environment
    Project     = var.project_name
  }
}

# Categories Table
resource "aws_dynamodb_table" "categories" {
  name           = "${var.project_name}-${var.environment}-categories"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "categoryId"

  attribute {
    name = "categoryId"
    type = "S"
  }

  attribute {
    name = "type"
    type = "S"
  }

  global_secondary_index {
    name               = "TypeIndex"
    hash_key           = "type"
    projection_type    = "ALL"
  }

  tags = {
    Name        = "${var.project_name}-${var.environment}-categories"
    Environment = var.environment
    Project     = var.project_name
  }
}

# Budgets Table
resource "aws_dynamodb_table" "budgets" {
  name           = "${var.project_name}-${var.environment}-budgets"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "budgetId"

  attribute {
    name = "budgetId"
    type = "S"
  }

  attribute {
    name = "categoryId"
    type = "S"
  }

  attribute {
    name = "period"
    type = "S"
  }

  global_secondary_index {
    name               = "CategoryIndex"
    hash_key           = "categoryId"
    projection_type    = "ALL"
  }

  global_secondary_index {
    name               = "PeriodIndex"
    hash_key           = "period"
    projection_type    = "ALL"
  }

  tags = {
    Name        = "${var.project_name}-${var.environment}-budgets"
    Environment = var.environment
    Project     = var.project_name
  }
}

# Goals Table
resource "aws_dynamodb_table" "goals" {
  name           = "${var.project_name}-${var.environment}-goals"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "goalId"

  attribute {
    name = "goalId"
    type = "S"
  }

  attribute {
    name = "deadline"
    type = "S"
  }

  global_secondary_index {
    name               = "DeadlineIndex"
    hash_key           = "deadline"
    projection_type    = "ALL"
  }

  tags = {
    Name        = "${var.project_name}-${var.environment}-goals"
    Environment = var.environment
    Project     = var.project_name
  }
}