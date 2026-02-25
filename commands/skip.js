const { SlashCommandBuilder } = require('discord.js');
const { queues } = require('../music/player');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('skip')
        .setDescription('Bỏ qua bài hiện tại'),

    async execute(interaction) {
        const queue = queues.get(interaction.guild.id);
        if (!queue) return interaction.reply('Không có nhạc đang phát');

        queue.player.stop();
        interaction.reply('⏭ Đã skip');
    }
};