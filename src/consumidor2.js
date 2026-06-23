// ============================================================
//  CONSUMIDOR 2 - Ing. Sistemas de Información
//  Recibe mensajes de la cola y los procesa
//  (mismo código que Consumidor 1, diferente nombre)
// ============================================================

const amqp = require('amqplib');

const RABBITMQ_URL = 'amqp://admin:admin@localhost:5672';
const NOMBRE_COLA  = 'hola_mundo';
const MI_NOMBRE    = 'Consumidor-2 (Persona B)';

async function escucharMensajes() {
  let conexion;

  try {
    console.log(`📥 [${MI_NOMBRE}] Conectando a RabbitMQ...`);
    conexion = await amqp.connect(RABBITMQ_URL);

    const canal = await conexion.createChannel();

    await canal.assertQueue(NOMBRE_COLA, { durable: true });

    // prefetch(1) garantiza reparto equitativo (round-robin)
    canal.prefetch(1);

    console.log(`✅ [${MI_NOMBRE}] Esperando mensajes en "${NOMBRE_COLA}". Presiona Ctrl+C para salir.\n`);

    canal.consume(NOMBRE_COLA, (msg) => {
      if (msg !== null) {
        const contenido = msg.content.toString();
        console.log(`📨 [${MI_NOMBRE}] Recibido: "${contenido}"`);

        // Este consumidor es más rápido: tarda solo 1 segundo
        // Verás que recibe MÁS mensajes que el Consumidor-1
        setTimeout(() => {
          console.log(`✔️  [${MI_NOMBRE}] Procesado: "${contenido}"\n`);
          canal.ack(msg);
        }, 1000);
      }
    });

  } catch (error) {
    console.error(`❌ [${MI_NOMBRE}] Error:`, error.message);
    console.error('💡 Asegúrate de que RabbitMQ esté corriendo (ver README)');
    if (conexion) await conexion.close().catch(() => {});
    process.exit(1);
  }
}

escucharMensajes();
