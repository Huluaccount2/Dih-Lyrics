"use strict";
const localChatContainer = document.getElementById("community-chat-root");
if (localChatContainer && window.DihlyricsChat) DihlyricsChat.mount(localChatContainer, { local: true });
