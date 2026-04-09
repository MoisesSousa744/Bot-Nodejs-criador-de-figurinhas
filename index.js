const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

// 1. Configurando o Cliente com as regras de segurança para servidores Linux (Render)
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox'] 
    }
});

// 2. Gerando o QR Code no terminal
client.on('qr', (qr) => {
    qrcode.generate(qr, { small: true });
    console.log('📱 Escaneie o QR Code acima com o seu WhatsApp!');
});

// 3. Avisando que conectou
client.on('ready', () => {
    console.log('✅ Bot conectado e pronto para criar figurinhas!');
});

// 4. A lógica principal: escutar mensagens e transformar em figurinha
client.on('message', async (msg) => {
    
    // Se a mensagem for uma mídia (foto, gif, vídeo)
    if (msg.hasMedia) {
        try {
            const media = await msg.downloadMedia();
            
            // Verifica se a mídia baixada é realmente uma imagem
            if (media.mimetype.includes('image')) {
                console.log('📷 Imagem recebida! Processando...');
                
                // Responde ao usuário
                await msg.reply('⏳ Transformando em figurinha...');

                // Envia a imagem de volta, mas convertida em figurinha
                await client.sendMessage(msg.from, media, { 
                    sendMediaAsSticker: true,
                    stickerName: 'Botzada', 
                    stickerAuthor: 'Dev' 
                });
                
                console.log('✨ Figurinha enviada com sucesso!');
            }
        } catch (error) {
            console.error('❌ Erro ao processar:', error);
            await msg.reply('Deu um erro aqui ao tentar fazer sua figurinha. 😢');
        }
    }
});

// 5. Ligando o bot
client.initialize();