const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
    authStrategy: new LocalAuth(),

    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox'
        ]
    }
});

// Guarda mídias temporariamente
const midias = new Map();

// QR CODE
client.on('qr', (qr) => {

    qrcode.generate(qr, {
        small: true
    });

    console.log('📱 Escaneie o QR Code');
});

// BOT ONLINE
client.on('ready', () => {

    console.log('✅ Bot conectado');
});

// RECEBER MENSAGENS
client.on('message', async (msg) => {

    try {

        // IGNORA STATUS
        if (msg.from === 'status@broadcast') return;

        // RECEBE MÍDIA
        if (msg.hasMedia) {

            const media = await msg.downloadMedia();

            if (!media) return;

            const tipo = media.mimetype;

            const ehImagem = tipo.includes('image');
            const ehVideo = tipo.includes('video');
            const ehGif = tipo.includes('gif');

            if (!ehImagem && !ehVideo && !ehGif) return;

            // Limite vídeo
            if (ehVideo) {

                const duracao = msg._data.seconds || 0;

                if (duracao > 5) {

                    await msg.reply(
                        '❌ O vídeo deve ter no máximo 5 segundos.'
                    );

                    console.log('❌ Vídeo maior que 5 segundos');

                    return;
                }
            }

            // Salva mídia
            midias.set(msg.from, {
                media,
                tipo
            });

            console.log('📥 Mídia salva');

            await msg.reply(
                '👀 Responda com "s" para transformar em figurinha.'
            );

            return;
        }

        // COMANDO
        const texto = msg.body.toLowerCase();

        if (texto === 's') {

            const dados = midias.get(msg.from);

            if (!dados) {

                await msg.reply(
                    '❌ Nenhuma mídia encontrada.'
                );

                return;
            }

            const ehAnimado =
                dados.tipo.includes('video') ||
                dados.tipo.includes('gif');

            console.log('⚙️ Criando figurinha...');

            // MENSAGEM DE PROCESSO
            const carregando = await msg.reply(
                '⏳ Criando figurinha...'
            );

            try {

                await client.sendMessage(
                    msg.from,
                    dados.media,
                    {
                        sendMediaAsSticker: true,

                        stickerName: 'Botzada',
                        stickerAuthor: 'Dev',

                        isAnimated: ehAnimado
                    }
                );

                console.log('✨ Figurinha enviada');

                await carregando.reply(
                    '✅ Figurinha criada com sucesso!'
                );

            } catch (erroSticker) {

                console.log('❌ Erro figurinha:', erroSticker);

                await carregando.reply(
                    '❌ Erro ao criar figurinha.\n\nVerifique se o FFmpeg está instalado.'
                );
            }

            // Limpa memória
            midias.delete(msg.from);
        }

    } catch (erro) {

        console.log('❌ Erro geral:', erro);
    }
});

// INICIA
client.initialize();