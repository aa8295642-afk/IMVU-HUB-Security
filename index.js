const { Client, GatewayIntentBits, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

const CONFIG = {
  TOKEN: process.env.TOKEN,
  TIMEOUT_DURATION: 24 * 60 * 60 * 1000,
  OWNER_ID: '1121143954247786587',
  EXEMPT_ROLES: [],
  EXEMPT_CHANNELS: [],
};

const INVITE_REGEX = /(?:https?:\/\/)?(?:www\.)?(?:discord\.(?:gg|io|me|li)|discordapp\.com\/invite|discord\.com\/invite)\/[a-zA-Z0-9\-]+/gi;

client.once('ready', () => {
  console.log(`✅ البوت شغال: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;
  if (CONFIG.EXEMPT_CHANNELS.includes(message.channel.id)) return;
  if (
    message.member.permissions.has(PermissionFlagsBits.ManageMessages) ||
    message.member.permissions.has(PermissionFlagsBits.Administrator)
  ) return;
  if (CONFIG.EXEMPT_ROLES.some(roleId => message.member.roles.cache.has(roleId))) return;
  if (!INVITE_REGEX.test(message.content)) return;

  const botMember = message.guild.members.me;
  if (
    !botMember.permissions.has(PermissionFlagsBits.ModerateMembers) ||
    !botMember.permissions.has(PermissionFlagsBits.ManageMessages)
  ) return;

  try {
    await message.delete().catch(() => {});
    await message.member.timeout(CONFIG.TIMEOUT_DURATION, 'نشر رابط سيرفر آخر');

    // بعت DM للأونر
    const owner = await client.users.fetch(CONFIG.OWNER_ID);
    if (owner) {
      const dmEmbed = new EmbedBuilder()
        .setColor(0xFF0000)
        .setTitle('🔴 رابط سيرفر خارجي')
        .addFields(
          { name: '👤 العضو', value: `${message.author.tag}\n(${message.author.id})`, inline: true },
          { name: '🏠 السيرفر', value: message.guild.name, inline: true },
          { name: '📢 القناة', value: `#${message.channel.name}`, inline: true },
          { name: '⏱️ العقوبة', value: 'تايم اوت 24 ساعة', inline: true },
          { name: '🔗 الرابط المحذوف', value: `\`\`\`${message.content.substring(0, 500)}\`\`\`` },
        )
        .setFooter({ text: 'IMVU HUB Security' })
        .setTimestamp();

      await owner.send({ embeds: [dmEmbed] });
    }

    console.log(`🔇 تم إسكات ${message.author.tag} في #${message.channel.name}`);

  } catch (err) {
    console.error('❌ خطأ:', err.message);
  }
});

client.login(CONFIG.TOKEN);
