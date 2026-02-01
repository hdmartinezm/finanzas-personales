output "api_gateway_url" {
  description = "URL of the API Gateway"
  value       = module.api_gateway.api_gateway_url
}

output "website_url" {
  description = "URL of the website"
  value       = module.s3_cloudfront.website_url
}

output "s3_bucket_name" {
  description = "Name of the S3 bucket for website hosting"
  value       = module.s3_cloudfront.s3_bucket_name
}

output "cloudfront_distribution_id" {
  description = "ID of the CloudFront distribution"
  value       = module.s3_cloudfront.cloudfront_distribution_id
}

# Database table names for reference
output "dynamodb_tables" {
  description = "DynamoDB table names"
  value = {
    transactions = module.dynamodb.transactions_table_name
    categories   = module.dynamodb.categories_table_name
    budgets      = module.dynamodb.budgets_table_name
    goals        = module.dynamodb.goals_table_name
  }
}