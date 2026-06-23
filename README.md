# 🐰 RabbitMQ - Proyecto Hola Mundo
**Ingeniería de Sistemas de Información**

Proyecto de demostración con **1 Productor** y **2 Consumidores** usando Node.js y RabbitMQ.

---

## 📋 Requisitos

- [Node.js](https://nodejs.org/) v18 o superior
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (para levantar RabbitMQ fácilmente)
- 3 terminales abiertas al mismo tiempo

---

## 🚀 Paso a Paso

### PASO 1 — Levantar RabbitMQ con Docker

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
docker-compose up -d
```

Espera ~15 segundos y verifica que esté listo:

```bash
docker ps
# Debes ver: rabbitmq-practica   Up X seconds (healthy)
```

🌐 **Panel Web de RabbitMQ:** Abre en tu navegador:
```
http://localhost:15672
Usuario: admin
Contraseña: admin
```

---

### PASO 2 — Instalar dependencias de Node.js

```bash
npm install
```

---

### PASO 3 — Abrir 3 terminales

Necesitas **3 terminales** abiertas en la carpeta del proyecto:

```
Terminal 1  →  Consumidor 1
Terminal 2  →  Consumidor 2
Terminal 3  →  Productor
```

---

### PASO 4 — Ejecutar (en este orden)

**Terminal 1 — Consumidor 1:**
```bash
npm run consumidor1
```

**Terminal 2 — Consumidor 2:**
```bash
npm run consumidor2
```

**Terminal 3 — Productor (espera ver que los consumidores están listos):**
```bash
npm run productor
```

---

## 👀 ¿Qué deberías ver?

```
=== Terminal 1 (Consumidor 1) ===
📥 [Consumidor-1] Conectando a RabbitMQ...
✅ [Consumidor-1] Esperando mensajes en "hola_mundo"...

📨 [Consumidor-1] Recibido: "Hola Mundo #1 - enviado a las 10:30:01"
✔️  [Consumidor-1] Procesado: "Hola Mundo #1 ..."

📨 [Consumidor-1] Recibido: "Hola Mundo #3 - enviado a las 10:30:03"
...

=== Terminal 2 (Consumidor 2) ===
📥 [Consumidor-2] Conectando a RabbitMQ...
✅ [Consumidor-2] Esperando mensajes en "hola_mundo"...

📨 [Consumidor-2] Recibido: "Hola Mundo #2 - enviado a las 10:30:02"
✔️  [Consumidor-2] Procesado: "Hola Mundo #2 ..."

📨 [Consumidor-2] Recibido: "Hola Mundo #4 - enviado a las 10:30:04"
...
```

⚡ **Nota importante:** El Consumidor-2 tarda 1 segundo en procesar, el Consumidor-1 tarda 2 segundos. Gracias al `prefetch(1)`, el Consumidor-2 recibirá **más mensajes** porque está disponible más rápido. Esto demuestra el reparto inteligente de trabajo.

---

## 🔍 Conceptos clave demostrados

| Concepto | Qué verás |
|----------|-----------|
| **Cola (Queue)** | `hola_mundo` — almacena los mensajes |
| **Round-robin** | Los mensajes se alternan entre consumidores |
| **prefetch(1)** | Reparto justo según velocidad de procesamiento |
| **ACK** | Confirmación de que el mensaje fue procesado |
| **Durabilidad** | La cola y mensajes sobreviven reinicios |

---

## 🌐 Conectarse con otro grupo

Para que otro grupo se conecte a **tu** RabbitMQ (o tú al de ellos):

### Opción A — El grupo A comparte su RabbitMQ

El grupo que "hostea" necesita:
1. Saber su **IP local** (en Windows: `ipconfig`, en Mac/Linux: `ifconfig`)
2. Asegurarse de que el firewall permite el puerto `5672`

Los demás grupos cambian en `productor.js` y `consumidorX.js`:
```javascript
// Antes (tu máquina):
const RABBITMQ_URL = 'amqp://admin:admin@localhost:5672';

// Después (máquina del grupo A — pon la IP real):
const RABBITMQ_URL = 'amqp://admin:admin@192.168.1.50:5672';
```

### Opción B — Crear un usuario por grupo

En el panel web (`http://localhost:15672`) → Admin → Add User:
- Crea usuarios para cada grupo: `grupo1`, `grupo2`, etc.
- Dale permisos sobre `/` (el virtual host por defecto)

Cada grupo conecta con sus credenciales:
```javascript
const RABBITMQ_URL = 'amqp://grupo2:contraseña@192.168.1.50:5672';
```

### Opción C — Usar una cola por grupo

Para que los mensajes de cada grupo no se mezclen, cambia el nombre de la cola:
```javascript
// Grupo 1
const NOMBRE_COLA = 'cola_grupo1';

// Grupo 2
const NOMBRE_COLA = 'cola_grupo2';

// Cola compartida entre grupos (para demostración inter-grupal)
const NOMBRE_COLA = 'cola_compartida';
```

---

## 🛑 Apagar todo

```bash
# Detener RabbitMQ:
docker-compose down

# Para eliminar también los datos guardados:
docker-compose down -v
```

---

## ❓ Solución de problemas

**Error: "ECONNREFUSED"**
→ RabbitMQ no está corriendo. Ejecuta `docker-compose up -d`

**Error: "ACCESS_REFUSED"**
→ Usuario o contraseña incorrectos en `RABBITMQ_URL`

**Los consumidores no reciben nada**
→ Verifica que estén corriendo ANTES de ejecutar el productor
→ O ejecuta el productor de nuevo (los mensajes ya se enviaron)

**Docker no está instalado**
→ Instala RabbitMQ directamente: https://www.rabbitmq.com/download.html
→ Luego crea el usuario: `rabbitmqctl add_user admin admin`
