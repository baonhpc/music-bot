const { 
    createAudioPlayer, 
    createAudioResource, 
    joinVoiceChannel, 
    AudioPlayerStatus 
} = require('@discordjs/voice');

const play = require('play-dl');

const queues = new Map();

async function playSong(guild, song) {
    const queue = queues.get(guild.id);

    if (!queue) return;

    // Nếu không còn bài
    if (!song) {
        queue.connection.destroy();
        queues.delete(guild.id);
        return;
    }

    // Nếu url bị lỗi
    if (!song.url) {
        console.log("❌ Song URL bị undefined");
        queue.songs.shift();
        return playSong(guild, queue.songs[0]);
    }

    try {

        const stream = await play.stream(song.url);
        const resource = createAudioResource(stream.stream, { inputType: stream.type });

        queue.player.play(resource);
        queue.connection.subscribe(queue.player);

        queue.player.once(AudioPlayerStatus.Idle, () => {

            if (queue.loopMode === 1) {
                playSong(guild, queue.songs[0]);
            }
            else if (queue.loopMode === 2) {
                queue.songs.push(queue.songs.shift());
                playSong(guild, queue.songs[0]);
            }
            else {
                queue.songs.shift();
                playSong(guild, queue.songs[0]);
            }
        });

    } catch (err) {
        console.log("❌ Lỗi stream:", err.message);
        queue.songs.shift();
        playSong(guild, queue.songs[0]);
    }
}

module.exports = { queues, playSong };