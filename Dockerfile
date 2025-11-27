# Imagen base de Node.js 18
FROM node:18-alpine

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm install --production

# Copiar el codigo de la aplicacion
COPY src/ ./src/

# Exponer el puerto 3000
EXPOSE 3000

# Variables de entorno por defecto (se sobrescriben con .env o docker-compose)
ENV NODE_ENV=production
ENV PORT=3000

# Comando para iniciar la aplicacion
CMD ["npm", "start"]
