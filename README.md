# 💰 Finanzas Personales

Una aplicación web moderna para el control y gestión de finanzas personales, construida con React, TypeScript y desplegada en AWS usando Infrastructure as Code (IaC).

## 🚀 Características

### 📊 Dashboard Interactivo
- Métricas clave en tiempo real
- Gráficos de tendencias mensuales
- Análisis de gastos por categoría
- Indicadores de salud financiera

### 💳 Gestión de Transacciones
- Registro de ingresos y gastos
- Categorización automática
- Filtros avanzados de búsqueda
- Separación entre gastos fijos y variables

### 📈 Presupuestos Inteligentes
- Creación de presupuestos por categoría
- Alertas de límites de gasto
- Seguimiento en tiempo real
- Recomendaciones personalizadas

### 📋 Reportes y Análisis
- Reportes mensuales detallados
- Análisis de tendencias
- Proyecciones financieras
- Exportación de datos

### 🎯 Metas Financieras
- Definición de objetivos de ahorro
- Seguimiento de progreso
- Cálculo de ahorros requeridos
- Recordatorios y motivación

## 🏗️ Arquitectura

### Frontend
- **React 18** con TypeScript
- **Tailwind CSS** para estilos
- **Recharts** para visualizaciones
- **React Router** para navegación
- **Vite** como bundler

### Backend & Infraestructura
- **AWS CloudFront** - CDN global
- **AWS S3** - Hosting estático
- **AWS API Gateway** - API REST
- **AWS Lambda** - Funciones serverless
- **AWS DynamoDB** - Base de datos NoSQL
- **AWS Cognito** - Autenticación
- **AWS CDK** - Infrastructure as Code

### DevOps
- **GitHub Actions** - CI/CD
- **AWS CDK** - Despliegue automatizado
- **Multi-environment** - Dev/Prod
- **Security scanning** - Auditorías automáticas

## 🛠️ Instalación y Desarrollo

### Prerrequisitos
- Node.js 18+
- AWS CLI configurado
- AWS CDK CLI instalado

### Desarrollo Local

```bash
# Clonar el repositorio
git clone <repository-url>
cd finanzas-personales

# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev
```

### Despliegue

#### Configuración de Secrets en GitHub
Configura los siguientes secrets en tu repositorio:

**Para Development:**
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

**Para Production:**
- `AWS_ACCESS_KEY_ID_PROD`
- `AWS_SECRET_ACCESS_KEY_PROD`
- `DOMAIN_NAME` (opcional)

#### Despliegue Automático
- **Development:** Push a la rama `develop`
- **Production:** Push a la rama `main`

#### Despliegue Manual

```bash
# Construir la aplicación
npm run build

# Desplegar infraestructura
cd infrastructure
npm install
npm run deploy
```

## 🌍 Ambientes

### Development
- **URL:** Generada automáticamente por CloudFront
- **Base de datos:** DynamoDB con eliminación automática
- **Dominio:** CloudFront distribution domain

### Production
- **URL:** Dominio personalizado (si se configura)
- **Base de datos:** DynamoDB con retención
- **Dominio:** Personalizado con certificado SSL

## 📱 Acceso Móvil

La aplicación está optimizada para dispositivos móviles y se puede acceder desde:
- **Navegadores web** en móviles
- **PWA** (Progressive Web App)
- **Responsive design** para todas las pantallas

## 🔒 Seguridad

- **Autenticación:** AWS Cognito
- **HTTPS:** Certificados SSL automáticos
- **CORS:** Configuración restrictiva
- **IAM:** Permisos mínimos necesarios
- **Encryption:** Datos encriptados en reposo

## 📊 Monitoreo

- **CloudWatch:** Logs y métricas
- **X-Ray:** Trazabilidad de requests
- **Health checks:** Monitoreo de disponibilidad

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🆘 Soporte

Si tienes preguntas o necesitas ayuda:
1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles

## 🗺️ Roadmap

- [ ] Integración con bancos (Open Banking)
- [ ] Notificaciones push
- [ ] Análisis con IA
- [ ] Aplicación móvil nativa
- [ ] Múltiples monedas
- [ ] Compartir presupuestos familiares

---

**¡Toma el control de tus finanzas! 💪**