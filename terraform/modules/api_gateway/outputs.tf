output "api_gateway_url" {
  description = "URL of the API Gateway"
  value       = aws_api_gateway_stage.finance_api_stage.invoke_url
}

output "api_gateway_id" {
  description = "ID of the API Gateway"
  value       = aws_api_gateway_rest_api.finance_api.id
}

output "api_gateway_execution_arn" {
  description = "Execution ARN of the API Gateway"
  value       = aws_api_gateway_rest_api.finance_api.execution_arn
}