const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer } = require('@discordjs/voice');
const play = require('play-dl');
const { queues, playSong } = require('../music/player');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('play')
        .setDescription('Phát nhạc')
        .addStringOption(option =>
            option.setName('song')
                .setDescription('Tên hoặc link YouTube')
                .setRequired(true)
        ),

    async execute(interaction) {

        const query = interaction.options.getString('song');
        const voiceChannel = interaction.member.voice.channel;

        if (!voiceChannel)
            return interaction.reply('Vào voice trước đã!');

        await interaction.deferReply();

        let video;

        // Nếu người dùng dán link YouTube
        if (play.yt_validate(query) === 'video') {
            const info = await play.video_info(query);
            video = info.video_details;
        }
        else {
            // Nếu người dùng gõ tên bài
            const result = await play.search(query, { limit: 1 });

            if (!result || result.length === 0) {
                return interaction.editReply('❌ Không tìm thấy bài.');
            }

            video = result[0];
        }

        if (!video || !video.url) {
            return interaction.editReply('❌ Không lấy được URL bài hát.');
        }

        const song = {
            title: video.title,
            url: video.url,
            duration: video.durationRaw || 'Không rõ',
            thumbnail: video.thumbnails?.[0]?.url || null
        };

        let queue = queues.get(interaction.guild.id);

        if (!queue) {

            const connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId: interaction.guild.id,
                adapterCreator: interaction.guild.voiceAdapterCreator,
            });

            const player = createAudioPlayer();

            queue = {
                voiceChannel,
                connection,
                player,
                songs: [],
                loopMode: 0
            };

            queues.set(interaction.guild.id, queue);
            queue.songs.push(song);
            playSong(interaction.guild, song);

        } else {
            queue.songs.push(song);
        }

        const embed = new EmbedBuilder()
            .setTitle('🎵 Đã thêm vào queue')
            .setDescription(`**${song.title}**`)
            .setColor('Green');

        if (song.thumbnail)
            embed.setThumbnail(song.thumbnail);

        interaction.editReply({ embeds: [embed] });
    }
};