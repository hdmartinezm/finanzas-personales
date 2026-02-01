output "transactions_table_name" {
  description = "Name of the transactions DynamoDB table"
  value       = aws_dynamodb_table.transactions.name
}

output "transactions_table_arn" {
  description = "ARN of the transactions DynamoDB table"
  value       = aws_dynamodb_table.transactions.arn
}

output "categories_table_name" {
  description = "Name of the categories DynamoDB table"
  value       = aws_dynamodb_table.categories.name
}

output "categories_table_arn" {
  description = "ARN of the categories DynamoDB table"
  value       = aws_dynamodb_table.categories.arn
}

output "budgets_table_name" {
  description = "Name of the budgets DynamoDB table"
  value       = aws_dynamodb_table.budgets.name
}

output "budgets_table_arn" {
  description = "ARN of the budgets DynamoDB table"
  value       = aws_dynamodb_table.budgets.arn
}

output "goals_table_name" {
  description = "Name of the goals DynamoDB table"
  value       = aws_dynamodb_table.goals.name
}

output "goals_table_arn" {
  description = "ARN of the goals DynamoDB table"
  value       = aws_dynamodb_table.goals.arn
}