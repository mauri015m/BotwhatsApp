client.on('message', async (msg) => {
    // Verificamos que arranque con !top
    if (msg.body.startsWith('!top')) {
        
        const chat = await msg.getChat();

        if (chat.isGroup) {
            
            // 1. EXTRAER EL TEMA
            // Cortamos los primeros 5 caracteres ("!top ") y limpiamos los espacios
            let tema = msg.body.substring(5).trim();
            
            // 2. VALIDAR SI HAY TEMA
            // Si el usuario solo mandó "!top" sin especificar nada, ponemos uno por defecto
            if (tema === "") {
                tema = "ALEATORIO";
            }

            const participantes = chat.participants;
            let mezclados = [...participantes].sort(() => Math.random() - 0.5);
            const top10 = mezclados.slice(0, 10);

            // 3. INYECTAR EL TEMA EN EL TÍTULO (Usamos toUpperCase() para que grite en mayúsculas)
            let respuesta = `🏆 *TOP 10 ${tema.toUpperCase()} DEL GRUPO:*\n\n`;
            let menciones = []; 

            for (let i = 0; i < top10.length; i++) {
                const contacto = await client.getContactById(top10[i].id._serialized);
                menciones.push(contacto); 
                respuesta += `${i + 1}. @${contacto.number}\n`;
            }

            await chat.sendMessage(respuesta, { mentions: menciones });
            
        } else {
            msg.reply("Este comando es exclusivo para grupos.");
        }
    }
});