const { SlashCommandBuilder } = require('discord.js');
const { queues } = require('../music/player');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stop')
        .setDescription('Dừng nhạc và rời voice'),

    async execute(interaction) {
        const queue = queues.get(interaction.guild.id);
        if (!queue) return interaction.reply('Không có nhạc');

        queue.connection.destroy();
        queues.delete(interaction.guild.id);
        interaction.reply('⏹ Đã dừng nhạc');
    }
};