// ============================================================
//  CONSUMIDOR 1 - Ing. Sistemas de Información
//  Recibe mensajes de la cola y los procesa
// ============================================================

const amqp = require('amqplib');

const RABBITMQ_URL = 'amqp://admin:admin@localhost:5672';
const NOMBRE_COLA  = 'hola_mundo';
const MI_NOMBRE    = 'Consumidor-1 (Persona A)';

async function escucharMensajes() {
  let conexion;

  try {
    console.log(`📥 [${MI_NOMBRE}] Conectando a RabbitMQ...`);
    conexion = await amqp.connect(RABBITMQ_URL);

    const canal = await conexion.createChannel();

    // Declara la misma cola que el productor
    await canal.assertQueue(NOMBRE_COLA, { durable: true });

    // prefetch(1) → no me envíes más de 1 mensaje a la vez
    // Así la carga se reparte equitativamente entre consumidores
    canal.prefetch(1);

    console.log(`✅ [${MI_NOMBRE}] Esperando mensajes en "${NOMBRE_COLA}". Presiona Ctrl+C para salir.\n`);

    // consume() queda escuchando indefinidamente
    canal.consume(NOMBRE_COLA, (msg) => {
      if (msg !== null) {
        const contenido = msg.content.toString();
        console.log(`📨 [${MI_NOMBRE}] Recibido: "${contenido}"`);

        // Simula que procesar el mensaje tarda 2 segundos
        setTimeout(() => {
          console.log(`✔️  [${MI_NOMBRE}] Procesado: "${contenido}"\n`);

          // ACK: le dice a RabbitMQ "procesé el mensaje correctamente, puedes eliminarlo"
          // Sin esto, RabbitMQ reencola el mensaje si el consumidor se cae
          canal.ack(msg);
        }, 2000);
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
