# Guía Rápida de Despliegue

## 🚀 Opción 1: Desarrollo Local (Más Rápido)

### Paso 1: Instalar dependencias
```powershell
cd "c:\Users\robbie\Desktop\lab nube"
npm install
```

### Paso 2: Copiar archivo .env
```powershell
Copy-Item .env.example .env
```

### Paso 3: Levantar con Docker Compose
```powershell
docker-compose up -d
```

### Paso 4: Abrir en navegador
```
http://localhost:3000
```

### Paso 5: Detener
```powershell
docker-compose down
```

---

## ☁️ Opción 2: Despliegue en AWS (Producción)

### Pre-requisitos
- AWS CLI instalado y configurado
- Key Pair creado en AWS EC2

### Paso 1: Desplegar stack
```powershell
aws cloudformation create-stack `
  --stack-name app-2fa-stack `
  --template-body file://cloudformation-template.yaml `
  --parameters `
    ParameterKey=KeyName,ParameterValue=TU_KEY_NAME `
    ParameterKey=DBUsername,ParameterValue=admin `
    ParameterKey=DBPassword,ParameterValue=TU_PASSWORD_SEGURO `
  --region us-east-1
```

### Paso 2: Esperar creación (15-20 minutos)
```powershell
aws cloudformation wait stack-create-complete --stack-name app-2fa-stack --region us-east-1
```

### Paso 3: Obtener IP de EC2
```powershell
$EC2_IP = (aws cloudformation describe-stacks --stack-name app-2fa-stack --region us-east-1 --query 'Stacks[0].Outputs[?OutputKey==`EC2PublicIP`].OutputValue' --output text)
echo $EC2_IP
```

### Paso 4: Copiar archivos a EC2
```powershell
scp -i TU_KEY.pem -r package.json src Dockerfile ubuntu@${EC2_IP}:/home/ubuntu/app/
```

### Paso 5: Conectar y configurar
```powershell
ssh -i TU_KEY.pem ubuntu@$EC2_IP
```

```bash
# En EC2
cd /home/ubuntu/app
sudo docker build -t auth-2fa-app .
npm install
node src/scripts/init-db.js
sudo docker run -d --name auth-app -p 3000:3000 --env-file .env auth-2fa-app
```

### Paso 6: Acceder
```
http://<EC2_IP>:3000
```

### Paso 7: Eliminar recursos (al terminar)
```powershell
aws cloudformation delete-stack --stack-name app-2fa-stack --region us-east-1
```

---

## 📋 Checklist

- [ ] npm install ejecutado
- [ ] Docker Compose funcionando localmente
- [ ] Stack CloudFormation desplegado
- [ ] Aplicación accesible en EC2
- [ ] 2FA probado con Google Authenticator
- [ ] Base de datos RDS funcionando
- [ ] Recursos eliminados al finalizar

---

Ver **README.md** para documentación completa.
