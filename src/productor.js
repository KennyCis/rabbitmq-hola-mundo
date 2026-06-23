// ============================================================
//  PRODUCTOR - Ing. Sistemas de Información
//  Envía mensajes "Hola Mundo" a la cola de RabbitMQ
// ============================================================

const amqp = require('amqplib');

// Cambia esta URL si usas otro host o credenciales
const RABBITMQ_URL = 'amqp://admin:admin@localhost:5672';
const NOMBRE_COLA  = 'hola_mundo';

async function enviarMensajes() {
  let conexion;

  try {
    console.log('📤 [PRODUCTOR] Conectando a RabbitMQ...');
    conexion = await amqp.connect(RABBITMQ_URL);

    const canal = await conexion.createChannel();

    // Declara la cola (si no existe, la crea; si existe, no hace nada)
    // durable: true → la cola sobrevive reinicios de RabbitMQ
    await canal.assertQueue(NOMBRE_COLA, { durable: true });

    console.log(`✅ [PRODUCTOR] Conectado. Enviando mensajes a la cola "${NOMBRE_COLA}"...\n`);

    // Envía 10 mensajes con una pausa de 1 segundo entre cada uno
    for (let i = 1; i <= 10; i++) {
      const mensaje = `Hola Mundo #${i} - enviado a las ${new Date().toLocaleTimeString()}`;

      canal.sendToQueue(
        NOMBRE_COLA,
        Buffer.from(mensaje),
        { persistent: true }   // persistent: true → el mensaje sobrevive reinicios
      );

      console.log(`➡️  [PRODUCTOR] Enviado: "${mensaje}"`);

      // Pausa de 1 segundo para que sea fácil de observar
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('\n🏁 [PRODUCTOR] Todos los mensajes enviados. Cerrando conexión...');
    await canal.close();
    await conexion.close();

  } catch (error) {
    console.error('❌ [PRODUCTOR] Error:', error.message);
    console.error('💡 Asegúrate de que RabbitMQ esté corriendo (ver README)');
    if (conexion) await conexion.close().catch(() => {});
    process.exit(1);
  }
}

enviarMensajes();
