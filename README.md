# 🚀 Aplicación Node.js con Autenticación 2FA

Aplicación completa con registro/login, autenticación de dos factores (2FA) usando Google Authenticator, desplegada en AWS con CloudFormation, Docker y RDS MySQL.

## 📋 Características

- ✅ Registro e inicio de sesión de usuarios
- ✅ Autenticación de dos factores (2FA) con Google Authenticator/Authy
- ✅ Base de datos MySQL en Amazon RDS
- ✅ Despliegue automatizado con CloudFormation
- ✅ Contenedorización con Docker y Docker Compose
- ✅ Interfaz web moderna y responsive
- ✅ Seguridad con bcrypt y sesiones

## 🛠️ Tecnologías

- **Backend**: Node.js + Express
- **Base de datos**: MySQL 8.0 (RDS en producción)
- **Autenticación 2FA**: Speakeasy + QRCode
- **Frontend**: EJS Templates + CSS
- **Infraestructura**: AWS CloudFormation, EC2, RDS
- **Contenedores**: Docker + Docker Compose

## 📦 Estructura del Proyecto

```
lab nube/
├── src/
│   ├── config/
│   │   └── database.js          # Configuración de MySQL
│   ├── routes/
│   │   └── authRoutes.js        # Rutas de autenticación
│   ├── services/
│   │   └── authService.js       # Lógica de negocio
│   ├── scripts/
│   │   └── init-db.js           # Script de inicialización de BD
│   ├── views/
│   │   ├── index.ejs            # Página de inicio
│   │   ├── register.ejs         # Formulario de registro
│   │   ├── login.ejs            # Formulario de login
│   │   ├── setup-2fa.ejs        # Configuración de 2FA
│   │   ├── verify-2fa.ejs       # Verificación de 2FA
│   │   └── dashboard.ejs        # Panel principal
│   └── server.js                # Servidor Express
├── cloudformation-template.yaml # Template de CloudFormation
├── Dockerfile                   # Imagen Docker
├── docker-compose.yml           # Orquestación local
├── init.sql                     # Esquema de base de datos
├── package.json                 # Dependencias
└── .env.example                 # Ejemplo de variables de entorno
```

---

## 🚀 PASO A PASO - DESPLIEGUE COMPLETO

### **PASO 1: Configuración Local (Desarrollo)**

#### 1.1 Instalar dependencias
```powershell
cd "c:\Users\robbie\Desktop\lab nube"
npm install
```

#### 1.2 Configurar variables de entorno
```powershell
# Copiar el archivo de ejemplo
Copy-Item .env.example .env

# Editar .env con tus valores
# Por ahora usa los valores por defecto para desarrollo local
```

#### 1.3 Levantar la aplicación con Docker Compose
```powershell
# Construir y levantar los contenedores
docker-compose up -d

# Ver los logs
docker-compose logs -f

# La aplicación estará disponible en http://localhost:3000
```

#### 1.4 Probar localmente
1. Abre http://localhost:3000
2. Regístrate con un usuario nuevo
3. Descarga Google Authenticator en tu teléfono
4. Escanea el código QR
5. Ingresa el código de 6 dígitos
6. ¡Listo! Ahora tienes 2FA activado

#### 1.5 Detener los contenedores
```powershell
docker-compose down
```

---

### **PASO 2: Preparar AWS**

#### 2.1 Crear un Key Pair (si no tienes uno)
```powershell
# Opción 1: Desde AWS Console
# 1. Ve a EC2 > Key Pairs
# 2. Create Key Pair
# 3. Nombre: "lab-nube-key"
# 4. Descarga el archivo .pem

# Opción 2: Desde AWS CLI
aws ec2 create-key-pair --key-name lab-nube-key --query 'KeyMaterial' --output text > lab-nube-key.pem
```

#### 2.2 Verificar región disponible
```powershell
# El template usa us-east-1 (Virginia del Norte)
# Si quieres otra región, edita la AMI en cloudformation-template.yaml
# Línea 164: ImageId: ami-0e001c9271cf7f3b9
```

---

### **PASO 3: Desplegar en AWS con CloudFormation**

#### 3.1 Validar el template
```powershell
aws cloudformation validate-template --template-body file://cloudformation-template.yaml
```

#### 3.2 Desplegar el stack
```powershell
# IMPORTANTE: Cambia "TU_PASSWORD_SEGURO" por una contraseña real
aws cloudformation create-stack `
  --stack-name app-2fa-stack `
  --template-body file://cloudformation-template.yaml `
  --parameters `
    ParameterKey=KeyName,ParameterValue=lab-nube-key `
    ParameterKey=DBUsername,ParameterValue=admin `
    ParameterKey=DBPassword,ParameterValue=TU_PASSWORD_SEGURO `
  --region us-east-1
```

#### 3.3 Monitorear el despliegue
```powershell
# Ver eventos del stack
aws cloudformation describe-stack-events --stack-name app-2fa-stack --region us-east-1

# Ver estado del stack (espera hasta que esté CREATE_COMPLETE)
aws cloudformation describe-stacks --stack-name app-2fa-stack --region us-east-1 --query 'Stacks[0].StackStatus'

# Esto puede tomar 15-20 minutos
```

#### 3.4 Obtener los outputs
```powershell
# Obtener IP pública de EC2
aws cloudformation describe-stacks `
  --stack-name app-2fa-stack `
  --region us-east-1 `
  --query 'Stacks[0].Outputs'

# Guarda estos valores:
# - EC2PublicIP: La IP de tu instancia
# - RDSEndpoint: El endpoint de tu base de datos
# - ApplicationURL: URL completa de la aplicación
```

---

### **PASO 4: Subir la aplicación a EC2**

#### 4.1 Conectarse a la instancia EC2
```powershell
# Obtener la IP pública
$EC2_IP = (aws cloudformation describe-stacks --stack-name app-2fa-stack --region us-east-1 --query 'Stacks[0].Outputs[?OutputKey==`EC2PublicIP`].OutputValue' --output text)

# Conectarse vía SSH
ssh -i lab-nube-key.pem ubuntu@$EC2_IP
```

#### 4.2 Preparar archivos en EC2
```bash
# Ya en la instancia EC2
cd /home/ubuntu

# Crear directorio del proyecto
mkdir -p app
cd app

# Ahora debes copiar los archivos desde tu máquina local
```

#### 4.3 Copiar archivos desde Windows a EC2
```powershell
# En tu máquina Windows, abre otra terminal
cd "c:\Users\robbie\Desktop\lab nube"

# Obtener la IP (si no la tienes)
$EC2_IP = (aws cloudformation describe-stacks --stack-name app-2fa-stack --region us-east-1 --query 'Stacks[0].Outputs[?OutputKey==`EC2PublicIP`].OutputValue' --output text)

# Copiar archivos con SCP
scp -i lab-nube-key.pem -r package.json src Dockerfile ubuntu@${EC2_IP}:/home/ubuntu/app/
```

#### 4.4 Configurar variables de entorno en EC2
```bash
# Ya en SSH en la instancia EC2
cd /home/ubuntu/app

# Obtener el endpoint de RDS (ya está en /home/appuser/app/.env por el UserData)
# O crear .env manualmente:
cat > .env << 'EOF'
DB_HOST=<TU_RDS_ENDPOINT>
DB_PORT=3306
DB_USER=admin
DB_PASSWORD=<TU_PASSWORD>
DB_NAME=appdb
PORT=3000
SESSION_SECRET=mi-secreto-super-seguro-produccion
EOF

# Reemplaza <TU_RDS_ENDPOINT> y <TU_PASSWORD> con los valores reales
```

---

### **PASO 5: Construir y ejecutar con Docker en EC2**

#### 5.1 Construir la imagen Docker
```bash
# En la instancia EC2
cd /home/ubuntu/app

# Construir imagen
sudo docker build -t auth-2fa-app .
```

#### 5.2 Inicializar la base de datos
```bash
# Instalar dependencias temporalmente para ejecutar el script
npm install

# Ejecutar script de inicialización
node src/scripts/init-db.js

# Si da error de conexión, verifica:
# 1. El RDS esté disponible (puede tardar 10-15 minutos)
# 2. El Security Group permita conexiones desde EC2
# 3. Las credenciales en .env sean correctas
```

#### 5.3 Ejecutar el contenedor
```bash
# Ejecutar aplicación
sudo docker run -d \
  --name auth-app \
  -p 3000:3000 \
  --env-file .env \
  auth-2fa-app

# Ver logs
sudo docker logs -f auth-app

# Verificar que esté corriendo
sudo docker ps
```

---

### **PASO 6: Probar la aplicación en producción**

#### 6.1 Obtener URL de la aplicación
```powershell
# En tu máquina Windows
aws cloudformation describe-stacks `
  --stack-name app-2fa-stack `
  --region us-east-1 `
  --query 'Stacks[0].Outputs[?OutputKey==`ApplicationURL`].OutputValue' `
  --output text
```

#### 6.2 Acceder a la aplicación
1. Abre la URL en tu navegador: `http://<EC2_IP>:3000`
2. Deberías ver la página de inicio
3. Regístrate con un nuevo usuario
4. Configura 2FA con Google Authenticator
5. ¡Listo!

---

### **PASO 7: Verificación y Troubleshooting**

#### 7.1 Verificar conectividad
```bash
# En la instancia EC2

# Verificar que el puerto 3000 esté escuchando
sudo netstat -tlnp | grep 3000

# Verificar conectividad a RDS
nc -zv <RDS_ENDPOINT> 3306

# Ver logs de la aplicación
sudo docker logs auth-app
```

#### 7.2 Problemas comunes

**Problema**: No puedo acceder a http://<EC2_IP>:3000
- Verifica el Security Group permita puerto 3000 desde 0.0.0.0/0
- Verifica que el contenedor esté corriendo: `sudo docker ps`

**Problema**: Error de conexión a base de datos
- Espera a que RDS termine de crear (10-15 minutos)
- Verifica credenciales en .env
- Verifica Security Group de RDS permita conexiones desde EC2

**Problema**: Error al construir imagen Docker
- Verifica que todos los archivos estén copiados
- Ejecuta: `sudo docker build -t auth-2fa-app . --no-cache`

---

### **PASO 8: Limpieza de recursos (cuando termines)**

```powershell
# ADVERTENCIA: Esto eliminará TODOS los recursos creados

# Eliminar el stack de CloudFormation
aws cloudformation delete-stack --stack-name app-2fa-stack --region us-east-1

# Monitorear eliminación
aws cloudformation describe-stacks --stack-name app-2fa-stack --region us-east-1

# Cuando diga "Stack not found" estará completamente eliminado
```

---

## 📊 Resumen de Puntos

### CloudFormation (5 pts) ✅
- ✅ Template completo con VPC, Subnets, Internet Gateway
- ✅ Instancia EC2 Ubuntu 20.04
- ✅ Security Group con puerto 3000 abierto
- ✅ UserData para instalar Docker, Docker Compose, Node.js
- ✅ Outputs con IP, DNS y URL de la aplicación

### Autenticación 2FA (7 pts) ✅
- ✅ Registro de usuarios con bcrypt
- ✅ Login con validación de contraseñas
- ✅ Generación de secreto 2FA con speakeasy
- ✅ QR Code para Google Authenticator
- ✅ Verificación de código TOTP de 6 dígitos
- ✅ Protección de rutas con middleware
- ✅ Sesiones persistentes

### RDS MySQL (3 pts) ✅
- ✅ Base de datos MySQL 8.0 en RDS
- ✅ DB Subnet Group en subnets privadas
- ✅ Security Group permitiendo conexiones solo desde EC2
- ✅ Backup automático configurado
- ✅ Conexión desde aplicación Node.js

### Docker (5 pts) ✅
- ✅ Dockerfile optimizado para Node.js
- ✅ docker-compose.yml con app y MySQL
- ✅ Healthcheck para MySQL
- ✅ Variables de entorno configuradas
- ✅ Puerto 3000 expuesto
- ✅ Script de inicialización de BD

---

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt (salt rounds: 10)
- Sesiones con secret configurable
- Validación de tokens 2FA con ventana de tiempo
- Security Groups restrictivos
- RDS en subnets privadas
- Variables de entorno para credenciales

## 📱 Uso de Google Authenticator

1. Descarga la app:
   - iOS: App Store > "Google Authenticator"
   - Android: Play Store > "Google Authenticator"

2. Escanea el QR code mostrado tras el login
3. La app generará códigos de 6 dígitos cada 30 segundos
4. Usa esos códigos para completar el login

---

## 🆘 Soporte

Si tienes problemas:

1. Verifica logs del stack:
   ```powershell
   aws cloudformation describe-stack-events --stack-name app-2fa-stack
   ```

2. Conéctate a EC2 y verifica logs:
   ```bash
   sudo docker logs auth-app
   ```

3. Verifica estado de RDS:
   ```powershell
   aws rds describe-db-instances --region us-east-1
   ```

---

## 📝 Notas Importantes

- **AMI**: La AMI especificada es para us-east-1. Si usas otra región, busca la AMI de Ubuntu 20.04 correspondiente
- **Costos**: EC2 t2.micro y RDS db.t3.micro están en free tier si aplica
- **Producción**: Cambia SESSION_SECRET y DB_PASSWORD por valores seguros
- **HTTPS**: Para producción, configura un certificado SSL/TLS
- **Dominio**: Opcionalmente, configura Route53 para un dominio personalizado

---

## ✅ Checklist de Entrega

- [x] CloudFormation template creado
- [x] Aplicación Node.js con Express
- [x] Registro e inicio de sesión
- [x] Autenticación 2FA con Google Authenticator
- [x] Conexión a RDS MySQL
- [x] Dockerfile configurado
- [x] docker-compose.yml configurado
- [x] Puerto 3000 expuesto
- [x] Documentación completa paso a paso

---

**¡Éxito con tu laboratorio! 🎉**
