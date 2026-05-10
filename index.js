const { Client, GatewayIntentBits } = require('discord.js');
const http = require('http');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

const usersFile = path.join(__dirname, 'users.json');

// Load users data
function loadUsers() {
    if (fs.existsSync(usersFile)) {
        return JSON.parse(fs.readFileSync(usersFile, 'utf8'));
    }
    return {};
}

// Save users data
function saveUsers(users) {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

// Get level from XP
function getLevel(xp) {
    return Math.floor(xp / 100) + 1;
}

client.once('ready', () => {
    console.log(`✅ Logged in as ${client.user.tag}`);
});

const port = process.env.PORT || 3000;

http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Bot is running');
}).listen(port, () => {
    console.log(`🌐 Health check server listening on port ${port}`);
});

client.on('messageCreate', message => {

    if (message.author.bot) return;

    let users = loadUsers();
    const userId = message.author.id;
    const XP_PER_MESSAGE = 10;

    // Add XP to user on every message
    if (!users[userId]) {
        users[userId] = {
            username: message.author.username,
            xp: 0,
            level: 1
        };
    }

    const oldLevel = getLevel(users[userId].xp);
    users[userId].xp += XP_PER_MESSAGE;
    const newLevel = getLevel(users[userId].xp);
    users[userId].level = newLevel;

    // Level up notification
    if (newLevel > oldLevel) {
        message.reply(`🎉 **Level Up!** You are now level **${newLevel}**!`);
    }

    saveUsers(users);

    // Commands
    if (message.content === 'saad') {
        message.reply('chutiya');
    }

    if (message.content === '!xp') {
        const userXp = users[userId].xp;
        const userLevel = users[userId].level;
        const xpInLevel = userXp % 100;
        message.reply(`📊 **${message.author.username}**\nLevel: **${userLevel}**\nXP: **${userXp}** (${xpInLevel}/100 in current level)`);
    }

    if (message.content === '!level') {
        const userLevel = users[userId].level;
        message.reply(`🏆 Your level: **${userLevel}**`);
    }

    if (message.content === '!leaderboard' || message.content === '!lb') {
        const sortedUsers = Object.values(users)
            .sort((a, b) => b.xp - a.xp)
            .slice(0, 10);

        let leaderboard = '🏅 **Top 10 Leaderboard**\n```\n';
        sortedUsers.forEach((user, index) => {
            leaderboard += `${index + 1}. ${user.username} - Lvl ${user.level} (${user.xp} XP)\n`;
        });
        leaderboard += '```';
        message.reply(leaderboard);
    }

    // Give random user XP (Mods only)
    if (message.content.startsWith('!giverandxp')) {
        // Check if user is mod (has Moderator role)
        const isMod = message.member.permissions.has('ModerateMembers') || 
                      message.member.roles.cache.some(role => role.name.toLowerCase() === 'moderator');

        if (!isMod) {
            return message.reply('❌ Only mods can use this command!');
        }

        const args = message.content.split(' ');
        const xpAmount = parseInt(args[1]);

        if (!xpAmount || isNaN(xpAmount) || xpAmount <= 0) {
            return message.reply('❌ Usage: `!giverandxp <amount>` (e.g., `!giverandxp 50`)');
        }

        // Get all user IDs
        const userIds = Object.keys(users);
        if (userIds.length === 0) {
            return message.reply('❌ No users in the system yet!');
        }

        // Pick random user
        const randomUserId = userIds[Math.floor(Math.random() * userIds.length)];
        const randomUser = users[randomUserId];

        const oldLevel = randomUser.level;
        randomUser.xp += xpAmount;
        randomUser.level = getLevel(randomUser.xp);

        saveUsers(users);

        let reply = `🎁 Random user **${randomUser.username}** got **${xpAmount} XP**!\nNew XP: **${randomUser.xp}** | Level: **${randomUser.level}**`;
        
        if (randomUser.level > oldLevel) {
            reply += ` 🎉 **Level Up!**`;
        }

        message.reply(reply);
    }

    // Give XP to a specific user (Mods only)
    if (message.content.startsWith('!givexp')) {
        // Check if user is mod
        const isMod = message.member.permissions.has('ModerateMembers') || 
                      message.member.roles.cache.some(role => role.name.toLowerCase() === 'moderator');

        if (!isMod) {
            return message.reply('❌ Only mods can use this command!');
        }

        const args = message.content.split(' ');
        const mentionedUser = message.mentions.users.first();
        const xpAmount = parseInt(args[2]);

        if (!mentionedUser) {
            return message.reply('❌ Usage: `!givexp @user <amount>` (e.g., `!givexp @John 50`)');
        }

        if (!xpAmount || isNaN(xpAmount) || xpAmount <= 0) {
            return message.reply('❌ Usage: `!givexp @user <amount>` (e.g., `!givexp @John 50`)');
        }

        const targetUserId = mentionedUser.id;

        // Initialize user if not exists
        if (!users[targetUserId]) {
            users[targetUserId] = {
                username: mentionedUser.username,
                xp: 0,
                level: 1
            };
        }

        const oldLevel = users[targetUserId].level;
        users[targetUserId].xp += xpAmount;
        users[targetUserId].level = getLevel(users[targetUserId].xp);

        saveUsers(users);

        let reply = `🎁 **${mentionedUser.username}** got **${xpAmount} XP**!\nNew XP: **${users[targetUserId].xp}** | Level: **${users[targetUserId].level}**`;
        
        if (users[targetUserId].level > oldLevel) {
            reply += ` 🎉 **Level Up!**`;
        }

        message.reply(reply);
    }

});

client.login(process.env.DISCORD_TOKEN);