require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");
const axios = require("axios");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const TOKEN = process.env.TOKEN;
const PLACE_ID = process.env.PLACE_ID;
const CHANNEL_ID = process.env.CHANNEL_ID;

const PLAYING_VC = process.env.PLAYING_VC;
const FAVORITES_VC = process.env.FAVORITES_VC;
const VISITS_VC = process.env.VISITS_VC;


let messageId = null;

async function updateStats() {
  try {
    const uni = await axios.get(`https://apis.roblox.com/universes/v1/places/${PLACE_ID}/universe`);
    const universeId = uni.data.universeId;

    const info = await axios.get(`https://games.roblox.com/v1/games?universeIds=${universeId}`);
    const game = info.data.data[0];

    const channel = await client.channels.fetch(CHANNEL_ID);

    const embed = {
      title: "🎮 Nokor Iris",
      fields: [
        { name: "🟢 Playing", value: `${game.playing}`, inline: true },
        { name: "⭐ Favorites", value: `${game.favoritedCount}`, inline: true },
        { name: "👁 Visits", value: `${game.visits}`, inline: true },
      ],
      color: 0x7b3fe4,
      footer: { text: "Auto-updates every 60s" }
    };

    // Update embed message
    if (!messageId) {
      const msg = await channel.send({ embeds: [embed] });
      messageId = msg.id;
      console.log("Sent first stats message:", messageId);
    } else {
      const msg = await channel.messages.fetch(messageId);
      await msg.edit({ embeds: [embed] });
    }

    // Update voice channel names
    const playingVC = await client.channels.fetch(PLAYING_VC);
    const favVC = await client.channels.fetch(FAVORITES_VC);
    const visitVC = await client.channels.fetch(VISITS_VC);

    await playingVC.setName(`🟢 Playing: ${game.playing}`);
    await favVC.setName(`⭐ Favorites: ${game.favoritedCount}`);
    await visitVC.setName(`👁 Visits: ${game.visits}`);

    console.log("Updated voice counters");

  } catch (err) {
    console.log("updateStats error:", err?.message || err);
  }
}


client.once("clientReady", async () => {
  console.log("Bot online as", client.user.tag);

  await updateStats();              // ✅ post immediately
  setInterval(updateStats, 60000);  // ✅ then update every 60s
});

client.login(TOKEN);
