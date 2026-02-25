const { SlashCommandBuilder } = require('discord.js');
const { queues } = require('../music/player');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('loop')
        .setDescription('Chế độ lặp nhạc')
        .addIntegerOption(option =>
            option.setName('mode')
                .setDescription('0: Tắt | 1: Lặp 1 bài | 2: Lặp toàn bộ')
                .setRequired(true)
                .addChoices(
                    { name: 'Tắt', value: 0 },
                    { name: 'Lặp 1 bài', value: 1 },
                    { name: 'Lặp toàn bộ', value: 2 }
                )
        ),

    async execute(interaction) {

        const queue = queues.get(interaction.guild.id);
        if (!queue)
            return interaction.reply('Không có nhạc đang phát');

        const mode = interaction.options.getInteger('mode');
        queue.loopMode = mode;

        interaction.reply(`🔁 Đã đổi chế độ loop: ${mode}`);
    }
};