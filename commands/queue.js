const { SlashCommandBuilder } = require('discord.js');
const { queues } = require('../music/player');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('queue')
        .setDescription('Xem danh sách bài'),

    async execute(interaction) {
        const queue = queues.get(interaction.guild.id);
        if (!queue || queue.songs.length === 0)
            return interaction.reply('Queue đang trống');

        const list = queue.songs
            .map((s, i) => `${i + 1}. ${s.title}`)
            .join('\n');

        interaction.reply(`🎶 Danh sách:\n${list}`);
    }
};