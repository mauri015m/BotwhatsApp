const fs = require('fs');

console.log('⏳ Aplicando parche extendido para WhatsApp Web...');

try {
    // Parche 1: Actualizar el inyector del navegador
    const utilsPath = './node_modules/whatsapp-web.js/src/util/Injected/Utils.js';
    let utilsCode = fs.readFileSync(utilsPath, 'utf8');
    utilsCode = utilsCode.split('chat.lastReceivedKey._serialized').join('(chat.lastReceivedKey._serialized || chat.lastReceivedKey.$1)');
    utilsCode = utilsCode.split('chat.id._serialized').join('(chat.id._serialized || chat.id.$1)');
    fs.writeFileSync(utilsPath, utilsCode);
    console.log('✅ Motor interno parchado (Utils.js).');

    // Parche 2: Actualizar el cliente de Node
    const clientPath = './node_modules/whatsapp-web.js/src/Client.js';
    let clientCode = fs.readFileSync(clientPath, 'utf8');
    clientCode = clientCode.split('._serialized').join('.$1');
    fs.writeFileSync(clientPath, clientCode);
    console.log('✅ Cliente principal parchado (Client.js).');

    // Parche 3: Actualizar la descarga de archivos multimedia (Solución cacería)
    const messagePath = './node_modules/whatsapp-web.js/src/structures/Message.js';
    let messageCode = fs.readFileSync(messagePath, 'utf8');
    messageCode = messageCode.split('this.id._serialized').join('(this.id._serialized || this.id.$1)');
    fs.writeFileSync(messagePath, messageCode);
    console.log('✅ Gestor de mensajes parchado (Message.js).');

    console.log('🚀 ¡Parche exitoso! Ya puedes encender el bot.');
} catch (error) {
    console.error('❌ Hubo un error parcheando:', error.message);
}