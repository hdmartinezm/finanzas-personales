# 🚀 Guía de Despliegue

Esta guía te ayudará a desplegar la aplicación de Finanzas Personales en AWS usando Infrastructure as Code (IaC).

## 📋 Prerrequisitos

### Software Requerido
- **Node.js 18+**
- **AWS CLI** configurado
- **AWS CDK CLI** instalado globalmente
- **Git** para control de versiones

### Cuentas y Permisos
- **Cuenta de AWS** con permisos administrativos
- **Cuenta de GitHub** para el repositorio
- **Dominio** (opcional, para producción)

## 🔧 Configuración Inicial

### 1. Configurar AWS CLI

```bash
aws configure
```

Proporciona:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (recomendado: us-east-1)
- Default output format (json)

### 2. Instalar CDK

```bash
npm install -g aws-cdk
```

### 3. Bootstrap CDK (solo la primera vez)

```bash
cdk bootstrap aws://ACCOUNT-NUMBER/REGION
```

## 🏗️ Arquitectura de Despliegue

### Componentes AWS
- **S3**: Hosting del frontend estático
- **CloudFront**: CDN global con SSL
- **API Gateway**: API REST
- **Lambda**: Funciones serverless
- **DynamoDB**: Base de datos NoSQL
- **Cognito**: Autenticación de usuarios
- **Route 53**: DNS (opcional)
- **Certificate Manager**: Certificados SSL

### Ambientes
- **Development**: `develop` branch
- **Production**: `main` branch

## 🚀 Despliegue Manual

### 1. Clonar y Configurar

```bash
git clone <repository-url>
cd finanzas-personales
./scripts/setup.sh
```

### 2. Build de la Aplicación

```bash
npm run build
```

### 3. Desplegar Infraestructura

```bash
cd infrastructure
npm run deploy
```

### Variables de Entorno

Para **Development**:
```bash
export ENVIRONMENT=dev
```

Para **Production**:
```bash
export ENVIRONMENT=prod
export DOMAIN_NAME=tu-dominio.com  # opcional
```

## 🤖 Despliegue Automático (GitHub Actions)

### 1. Configurar Secrets en GitHub

Ve a tu repositorio → Settings → Secrets and variables → Actions

**Para Development:**
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

**Para Production:**
- `AWS_ACCESS_KEY_ID_PROD`
- `AWS_SECRET_ACCESS_KEY_PROD`
- `DOMAIN_NAME` (opcional)

### 2. Workflow Automático

- **Push a `develop`** → Despliega a Development
- **Push a `main`** → Despliega a Production
- **Pull Request** → Ejecuta tests y security scan

### 3. Monitorear Despliegue

1. Ve a la pestaña **Actions** en GitHub
2. Selecciona el workflow en ejecución
3. Revisa los logs de cada step

## 🌐 Configuración de Dominio (Opcional)

### 1. Registrar Dominio en Route 53

```bash
aws route53domains register-domain --domain-name tu-dominio.com
```

### 2. Configurar en GitHub Secrets

Agrega `DOMAIN_NAME` con tu dominio en los secrets de GitHub.

### 3. Redesplegar

El próximo despliegue configurará automáticamente:
- Certificado SSL
- Registro DNS
- CloudFront con dominio personalizado

## 📊 Monitoreo y Logs

### CloudWatch Logs

```bash
aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/finanzas"
```

### Métricas de CloudFront

```bash
aws cloudwatch get-metric-statistics \
  --namespace AWS/CloudFront \
  --metric-name Requests \
  --dimensions Name=DistributionId,Value=YOUR_DISTRIBUTION_ID \
  --start-time 2024-01-01T00:00:00Z \
  --end-time 2024-01-02T00:00:00Z \
  --period 3600 \
  --statistics Sum
```

## 🔒 Seguridad

### Permisos IAM Mínimos

El stack crea roles con permisos mínimos necesarios:
- Lambda: Solo acceso a DynamoDB específico
- CloudFront: Solo acceso a S3 bucket específico
- API Gateway: Solo invocación de Lambda específica

### Encriptación

- **DynamoDB**: Encriptación en reposo con AWS KMS
- **S3**: Encriptación AES-256
- **CloudFront**: HTTPS obligatorio
- **API Gateway**: TLS 1.2+

## 🗑️ Destruir Infraestructura

### Manual

```bash
cd infrastructure
npm run destroy
```

### Automático (GitHub Actions)

1. Ve a Actions → Destroy Infrastructure
2. Selecciona el ambiente
3. Escribe "DESTROY" para confirmar
4. Ejecuta el workflow

## 🐛 Troubleshooting

### Error: Stack already exists

```bash
cdk destroy
cdk deploy
```

### Error: Certificate validation timeout

Verifica que el dominio esté configurado en Route 53 y los registros DNS sean correctos.

### Error: Lambda timeout

Aumenta el timeout en `finanzas-personales-stack.ts`:

```typescript
timeout: cdk.Duration.seconds(30)
```

### Error: DynamoDB throttling

Cambia a billing mode provisioned:

```typescript
billingMode: dynamodb.BillingMode.PROVISIONED,
readCapacity: 5,
writeCapacity: 5,
```

## 📈 Optimizaciones

### Performance
- CloudFront cache configurado para assets estáticos
- Lambda cold start optimizado
- DynamoDB con índices GSI para consultas eficientes

### Costos
- Pay-per-request en DynamoDB
- Lambda solo cobra por ejecución
- CloudFront con price class optimizada

### Escalabilidad
- Auto-scaling en Lambda
- CloudFront global
- DynamoDB serverless

## 📞 Soporte

Si encuentras problemas:

1. **Revisa los logs** en CloudWatch
2. **Verifica la configuración** de AWS CLI
3. **Consulta la documentación** de AWS CDK
4. **Crea un issue** en GitHub con detalles del error

---

**¡Tu aplicación de finanzas personales está lista para el mundo! 🌍**