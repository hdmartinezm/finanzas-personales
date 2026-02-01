"""
Personal Finance API Lambda Handler
Python 3.13 compatible (latest available in AWS Lambda)
"""

import json
import os
import boto3
import uuid
from datetime import datetime
from decimal import Decimal
from typing import Dict, Any, List, Optional

# Initialize DynamoDB client
dynamodb = boto3.resource('dynamodb')

# Get table names from environment variables
TRANSACTIONS_TABLE = os.environ['TRANSACTIONS_TABLE']
CATEGORIES_TABLE = os.environ['CATEGORIES_TABLE']
BUDGETS_TABLE = os.environ['BUDGETS_TABLE']
GOALS_TABLE = os.environ['GOALS_TABLE']
CORS_ORIGIN = os.environ.get('CORS_ORIGIN', '*')

# Initialize tables
transactions_table = dynamodb.Table(TRANSACTIONS_TABLE)
categories_table = dynamodb.Table(CATEGORIES_TABLE)
budgets_table = dynamodb.Table(BUDGETS_TABLE)
goals_table = dynamodb.Table(GOALS_TABLE)

def decimal_default(obj):
    """JSON serializer for objects not serializable by default json code"""
    if isinstance(obj, Decimal):
        return float(obj)
    raise TypeError

def cors_headers():
    """Return CORS headers"""
    return {
        'Access-Control-Allow-Origin': CORS_ORIGIN,
        'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
    }

def success_response(data: Any, status_code: int = 200) -> Dict[str, Any]:
    """Return a successful API response"""
    return {
        'statusCode': status_code,
        'headers': cors_headers(),
        'body': json.dumps({
            'success': True,
            'data': data
        }, default=decimal_default)
    }

def error_response(message: str, status_code: int = 400) -> Dict[str, Any]:
    """Return an error API response"""
    return {
        'statusCode': status_code,
        'headers': cors_headers(),
        'body': json.dumps({
            'success': False,
            'error': message
        })
    }

def handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """Main Lambda handler"""
    try:
        print(f"Event: {json.dumps(event)}")
        
        # Handle CORS preflight requests
        if event.get('httpMethod') == 'OPTIONS':
            return {
                'statusCode': 200,
                'headers': cors_headers(),
                'body': ''
            }
        
        # Extract path and method
        path = event.get('path', '')
        method = event.get('httpMethod', '')
        
        # Remove /api/v1 prefix if present
        if path.startswith('/api/v1'):
            path = path[7:]
        
        print(f"Processing {method} {path}")
        
        # Route requests
        if path.startswith('/transactions'):
            return handle_transactions(event, path, method)
        elif path.startswith('/categories'):
            return handle_categories(event, path, method)
        elif path.startswith('/budgets'):
            return handle_budgets(event, path, method)
        elif path.startswith('/goals'):
            return handle_goals(event, path, method)
        else:
            return error_response(f"Path not found: {path}", 404)
            
    except Exception as e:
        print(f"Error: {str(e)}")
        return error_response(f"Internal server error: {str(e)}", 500)

# ========================================
# TRANSACTIONS HANDLERS
# ========================================

def handle_transactions(event: Dict[str, Any], path: str, method: str) -> Dict[str, Any]:
    """Handle transactions endpoints"""
    
    if method == 'GET' and path == '/transactions':
        return get_transactions()
    elif method == 'POST' and path == '/transactions':
        return create_transaction(event)
    elif method == 'PUT' and path.startswith('/transactions/'):
        transaction_id = path.split('/')[-1]
        return update_transaction(event, transaction_id)
    elif method == 'DELETE' and path.startswith('/transactions/'):
        transaction_id = path.split('/')[-1]
        return delete_transaction(transaction_id)
    else:
        return error_response(f"Method {method} not allowed for {path}", 405)

def get_transactions() -> Dict[str, Any]:
    """Get all transactions"""
    try:
        response = transactions_table.scan()
        transactions = response.get('Items', [])
        
        return success_response({
            'transactions': transactions,
            'count': len(transactions)
        })
    except Exception as e:
        return error_response(f"Error fetching transactions: {str(e)}")

def create_transaction(event: Dict[str, Any]) -> Dict[str, Any]:
    """Create a new transaction"""
    try:
        body = json.loads(event.get('body', '{}'))
        
        # Validate required fields
        required_fields = ['concepto', 'monto', 'categoria', 'date', 'type']
        for field in required_fields:
            if field not in body:
                return error_response(f"Missing required field: {field}")
        
        # Create transaction item
        transaction_id = str(uuid.uuid4())
        transaction = {
            'transactionId': transaction_id,
            'concepto': body['concepto'],
            'monto': Decimal(str(body['monto'])),
            'categoria': body['categoria'],
            'date': body['date'],
            'type': body['type'],
            'isFixed': body.get('isFixed', False),
            'pagado': body.get('pagado', 'NO'),
            'metodoPago': body.get('metodoPago', 'TC'),
            'moneda': body.get('moneda', 'MXN'),
            'notas': body.get('notas', ''),
            'createdAt': datetime.utcnow().isoformat(),
            'updatedAt': datetime.utcnow().isoformat()
        }
        
        # Save to DynamoDB
        transactions_table.put_item(Item=transaction)
        
        return success_response(transaction, 201)
        
    except Exception as e:
        return error_response(f"Error creating transaction: {str(e)}")

def update_transaction(event: Dict[str, Any], transaction_id: str) -> Dict[str, Any]:
    """Update an existing transaction"""
    try:
        body = json.loads(event.get('body', '{}'))
        
        # Get existing transaction
        response = transactions_table.get_item(Key={'transactionId': transaction_id})
        if 'Item' not in response:
            return error_response("Transaction not found", 404)
        
        # Update fields
        update_expression = "SET updatedAt = :updatedAt"
        expression_values = {':updatedAt': datetime.utcnow().isoformat()}
        
        updateable_fields = ['concepto', 'monto', 'categoria', 'date', 'type', 'isFixed', 'pagado', 'metodoPago', 'moneda', 'notas']
        
        for field in updateable_fields:
            if field in body:
                update_expression += f", {field} = :{field}"
                if field == 'monto':
                    expression_values[f':{field}'] = Decimal(str(body[field]))
                else:
                    expression_values[f':{field}'] = body[field]
        
        # Update in DynamoDB
        transactions_table.update_item(
            Key={'transactionId': transaction_id},
            UpdateExpression=update_expression,
            ExpressionAttributeValues=expression_values
        )
        
        # Get updated transaction
        response = transactions_table.get_item(Key={'transactionId': transaction_id})
        
        return success_response(response['Item'])
        
    except Exception as e:
        return error_response(f"Error updating transaction: {str(e)}")

def delete_transaction(transaction_id: str) -> Dict[str, Any]:
    """Delete a transaction"""
    try:
        # Check if transaction exists
        response = transactions_table.get_item(Key={'transactionId': transaction_id})
        if 'Item' not in response:
            return error_response("Transaction not found", 404)
        
        # Delete from DynamoDB
        transactions_table.delete_item(Key={'transactionId': transaction_id})
        
        return success_response({'message': 'Transaction deleted successfully'})
        
    except Exception as e:
        return error_response(f"Error deleting transaction: {str(e)}")

# ========================================
# CATEGORIES HANDLERS
# ========================================

def handle_categories(event: Dict[str, Any], path: str, method: str) -> Dict[str, Any]:
    """Handle categories endpoints"""
    
    if method == 'GET' and path == '/categories':
        return get_categories()
    elif method == 'POST' and path == '/categories':
        return create_category(event)
    elif method == 'PUT' and path.startswith('/categories/'):
        category_id = path.split('/')[-1]
        return update_category(event, category_id)
    elif method == 'DELETE' and path.startswith('/categories/'):
        category_id = path.split('/')[-1]
        return delete_category(category_id)
    else:
        return error_response(f"Method {method} not allowed for {path}", 405)

def get_categories() -> Dict[str, Any]:
    """Get all categories"""
    try:
        response = categories_table.scan()
        categories = response.get('Items', [])
        
        return success_response(categories)
    except Exception as e:
        return error_response(f"Error fetching categories: {str(e)}")

def create_category(event: Dict[str, Any]) -> Dict[str, Any]:
    """Create a new category"""
    try:
        body = json.loads(event.get('body', '{}'))
        
        # Validate required fields
        required_fields = ['name', 'type', 'color']
        for field in required_fields:
            if field not in body:
                return error_response(f"Missing required field: {field}")
        
        # Create category item
        category_id = str(uuid.uuid4())
        category = {
            'categoryId': category_id,
            'name': body['name'],
            'type': body['type'],
            'color': body['color'],
            'createdAt': datetime.utcnow().isoformat(),
            'updatedAt': datetime.utcnow().isoformat()
        }
        
        # Save to DynamoDB
        categories_table.put_item(Item=category)
        
        return success_response(category, 201)
        
    except Exception as e:
        return error_response(f"Error creating category: {str(e)}")

def update_category(event: Dict[str, Any], category_id: str) -> Dict[str, Any]:
    """Update an existing category"""
    try:
        body = json.loads(event.get('body', '{}'))
        
        # Get existing category
        response = categories_table.get_item(Key={'categoryId': category_id})
        if 'Item' not in response:
            return error_response("Category not found", 404)
        
        # Update fields
        update_expression = "SET updatedAt = :updatedAt"
        expression_values = {':updatedAt': datetime.utcnow().isoformat()}
        
        updateable_fields = ['name', 'type', 'color']
        
        for field in updateable_fields:
            if field in body:
                update_expression += f", {field} = :{field}"
                expression_values[f':{field}'] = body[field]
        
        # Update in DynamoDB
        categories_table.update_item(
            Key={'categoryId': category_id},
            UpdateExpression=update_expression,
            ExpressionAttributeValues=expression_values
        )
        
        # Get updated category
        response = categories_table.get_item(Key={'categoryId': category_id})
        
        return success_response(response['Item'])
        
    except Exception as e:
        return error_response(f"Error updating category: {str(e)}")

def delete_category(category_id: str) -> Dict[str, Any]:
    """Delete a category"""
    try:
        # Check if category exists
        response = categories_table.get_item(Key={'categoryId': category_id})
        if 'Item' not in response:
            return error_response("Category not found", 404)
        
        # Delete from DynamoDB
        categories_table.delete_item(Key={'categoryId': category_id})
        
        return success_response({'message': 'Category deleted successfully'})
        
    except Exception as e:
        return error_response(f"Error deleting category: {str(e)}")

# ========================================
# BUDGETS HANDLERS
# ========================================

def handle_budgets(event: Dict[str, Any], path: str, method: str) -> Dict[str, Any]:
    """Handle budgets endpoints"""
    
    if method == 'GET' and path == '/budgets':
        return get_budgets()
    elif method == 'POST' and path == '/budgets':
        return create_budget(event)
    elif method == 'PUT' and path.startswith('/budgets/'):
        budget_id = path.split('/')[-1]
        return update_budget(event, budget_id)
    elif method == 'DELETE' and path.startswith('/budgets/'):
        budget_id = path.split('/')[-1]
        return delete_budget(budget_id)
    else:
        return error_response(f"Method {method} not allowed for {path}", 405)

def get_budgets() -> Dict[str, Any]:
    """Get all budgets"""
    try:
        response = budgets_table.scan()
        budgets = response.get('Items', [])
        
        return success_response(budgets)
    except Exception as e:
        return error_response(f"Error fetching budgets: {str(e)}")

def create_budget(event: Dict[str, Any]) -> Dict[str, Any]:
    """Create a new budget"""
    try:
        body = json.loads(event.get('body', '{}'))
        
        # Validate required fields
        required_fields = ['categoryId', 'amount', 'period']
        for field in required_fields:
            if field not in body:
                return error_response(f"Missing required field: {field}")
        
        # Create budget item
        budget_id = str(uuid.uuid4())
        budget = {
            'budgetId': budget_id,
            'categoryId': body['categoryId'],
            'amount': Decimal(str(body['amount'])),
            'period': body['period'],
            'spent': Decimal('0'),
            'year': body.get('year', datetime.now().year),
            'month': body.get('month', datetime.now().month),
            'createdAt': datetime.utcnow().isoformat(),
            'updatedAt': datetime.utcnow().isoformat()
        }
        
        # Save to DynamoDB
        budgets_table.put_item(Item=budget)
        
        return success_response(budget, 201)
        
    except Exception as e:
        return error_response(f"Error creating budget: {str(e)}")

def update_budget(event: Dict[str, Any], budget_id: str) -> Dict[str, Any]:
    """Update an existing budget"""
    try:
        body = json.loads(event.get('body', '{}'))
        
        # Get existing budget
        response = budgets_table.get_item(Key={'budgetId': budget_id})
        if 'Item' not in response:
            return error_response("Budget not found", 404)
        
        # Update fields
        update_expression = "SET updatedAt = :updatedAt"
        expression_values = {':updatedAt': datetime.utcnow().isoformat()}
        
        updateable_fields = ['categoryId', 'amount', 'period', 'spent', 'year', 'month']
        
        for field in updateable_fields:
            if field in body:
                update_expression += f", {field} = :{field}"
                if field in ['amount', 'spent']:
                    expression_values[f':{field}'] = Decimal(str(body[field]))
                else:
                    expression_values[f':{field}'] = body[field]
        
        # Update in DynamoDB
        budgets_table.update_item(
            Key={'budgetId': budget_id},
            UpdateExpression=update_expression,
            ExpressionAttributeValues=expression_values
        )
        
        # Get updated budget
        response = budgets_table.get_item(Key={'budgetId': budget_id})
        
        return success_response(response['Item'])
        
    except Exception as e:
        return error_response(f"Error updating budget: {str(e)}")

def delete_budget(budget_id: str) -> Dict[str, Any]:
    """Delete a budget"""
    try:
        # Check if budget exists
        response = budgets_table.get_item(Key={'budgetId': budget_id})
        if 'Item' not in response:
            return error_response("Budget not found", 404)
        
        # Delete from DynamoDB
        budgets_table.delete_item(Key={'budgetId': budget_id})
        
        return success_response({'message': 'Budget deleted successfully'})
        
    except Exception as e:
        return error_response(f"Error deleting budget: {str(e)}")

# ========================================
# GOALS HANDLERS
# ========================================

def handle_goals(event: Dict[str, Any], path: str, method: str) -> Dict[str, Any]:
    """Handle goals endpoints"""
    
    if method == 'GET' and path == '/goals':
        return get_goals()
    elif method == 'POST' and path == '/goals':
        return create_goal(event)
    elif method == 'PUT' and path.startswith('/goals/'):
        goal_id = path.split('/')[-1]
        return update_goal(event, goal_id)
    elif method == 'DELETE' and path.startswith('/goals/'):
        goal_id = path.split('/')[-1]
        return delete_goal(goal_id)
    else:
        return error_response(f"Method {method} not allowed for {path}", 405)

def get_goals() -> Dict[str, Any]:
    """Get all goals"""
    try:
        response = goals_table.scan()
        goals = response.get('Items', [])
        
        return success_response(goals)
    except Exception as e:
        return error_response(f"Error fetching goals: {str(e)}")

def create_goal(event: Dict[str, Any]) -> Dict[str, Any]:
    """Create a new goal"""
    try:
        body = json.loads(event.get('body', '{}'))
        
        # Validate required fields
        required_fields = ['name', 'targetAmount', 'deadline']
        for field in required_fields:
            if field not in body:
                return error_response(f"Missing required field: {field}")
        
        # Create goal item
        goal_id = str(uuid.uuid4())
        goal = {
            'goalId': goal_id,
            'name': body['name'],
            'targetAmount': Decimal(str(body['targetAmount'])),
            'currentAmount': Decimal(str(body.get('currentAmount', 0))),
            'deadline': body['deadline'],
            'description': body.get('description', ''),
            'createdAt': datetime.utcnow().isoformat(),
            'updatedAt': datetime.utcnow().isoformat()
        }
        
        # Save to DynamoDB
        goals_table.put_item(Item=goal)
        
        return success_response(goal, 201)
        
    except Exception as e:
        return error_response(f"Error creating goal: {str(e)}")

def update_goal(event: Dict[str, Any], goal_id: str) -> Dict[str, Any]:
    """Update an existing goal"""
    try:
        body = json.loads(event.get('body', '{}'))
        
        # Get existing goal
        response = goals_table.get_item(Key={'goalId': goal_id})
        if 'Item' not in response:
            return error_response("Goal not found", 404)
        
        # Update fields
        update_expression = "SET updatedAt = :updatedAt"
        expression_values = {':updatedAt': datetime.utcnow().isoformat()}
        
        updateable_fields = ['name', 'targetAmount', 'currentAmount', 'deadline', 'description']
        
        for field in updateable_fields:
            if field in body:
                update_expression += f", {field} = :{field}"
                if field in ['targetAmount', 'currentAmount']:
                    expression_values[f':{field}'] = Decimal(str(body[field]))
                else:
                    expression_values[f':{field}'] = body[field]
        
        # Update in DynamoDB
        goals_table.update_item(
            Key={'goalId': goal_id},
            UpdateExpression=update_expression,
            ExpressionAttributeValues=expression_values
        )
        
        # Get updated goal
        response = goals_table.get_item(Key={'goalId': goal_id})
        
        return success_response(response['Item'])
        
    except Exception as e:
        return error_response(f"Error updating goal: {str(e)}")

def delete_goal(goal_id: str) -> Dict[str, Any]:
    """Delete a goal"""
    try:
        # Check if goal exists
        response = goals_table.get_item(Key={'goalId': goal_id})
        if 'Item' not in response:
            return error_response("Goal not found", 404)
        
        # Delete from DynamoDB
        goals_table.delete_item(Key={'goalId': goal_id})
        
        return success_response({'message': 'Goal deleted successfully'})
        
    except Exception as e:
        return error_response(f"Error deleting goal: {str(e)}")