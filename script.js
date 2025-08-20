document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const messagesContainer = document.getElementById('messages');
    const userInput = document.getElementById('userInput');
    const sendBtn = document.getElementById('sendBtn');
    const voiceBtn = document.getElementById('voiceBtn');
    const emojiBtn = document.getElementById('emojiBtn');
    const emojiPicker = document.getElementById('emojiPicker');
    const emojiContainer = document.getElementById('emojiContainer');
    const themeToggle = document.getElementById('themeToggle');
    const clearChat = document.getElementById('clearChat');
    const closeEmoji = document.getElementById('closeEmoji');
    const charCounter = document.getElementById('charCounter');
    const emojiCategories = document.querySelectorAll('.emoji-categories button');

    // State
    let messageHistory = [];
    let isTyping = false;
    let recognition = null;
    let isRecording = false;

    // Emoji data
    const emojiData = {
        smileys: ['😀','😃','😄','😁','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤫','🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬','🤥'],
        people: ['👶','👧','🧒','👦','👩','🧑','👨','👵','🧓','👴','👲','👳‍♀️','👳‍♂️','🧕','👮‍♀️','👮‍♂️','👷‍♀️','👷‍♂️','💂‍♀️','💂‍♂️','🕵️‍♀️','🕵️‍♂️','👩‍⚕️','👨‍⚕️','👩‍🌾','👨‍🌾','👩‍🍳','👨‍🍳','👩‍🎓','👨‍🎓','👩‍🎤','👨‍🎤','👩‍🏫','👨‍🏫','👩‍🏭','👨‍🏭'],
        animals: ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐽','🐸','🐵','🙈','🙉','🙊','🐒','🐔','🐧','🐦','🐤','🐣','🐥','🦆','🦅','🦉','🦇','🐺']
    };

    // Utility: render emojis in picker
    function loadEmojis(category) {
        emojiContainer.innerHTML = "";
        emojiData[category].forEach(e => {
            const span = document.createElement("span");
            span.textContent = e;
            span.addEventListener("click", () => {
                userInput.value += e;
                updateCharCounter();
                emojiPicker.classList.remove("active");
            });
            emojiContainer.appendChild(span);
        });
    }

    // Event Listeners
    emojiBtn.addEventListener('click', () => {
        emojiPicker.classList.toggle('active');
        loadEmojis('smileys'); // default
    });

    closeEmoji.addEventListener('click', () => {
        emojiPicker.classList.remove('active');
    });

    emojiCategories.forEach(btn => {
        btn.addEventListener('click', () => {
            loadEmojis(btn.dataset.category);
        });
    });

    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem("theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
    });

    clearChat.addEventListener('click', () => {
        messagesContainer.innerHTML = "";
        messageHistory = [];
    });

    sendBtn.addEventListener('click', sendMessage);

    userInput.addEventListener('keydown', e => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Character counter
    userInput.addEventListener("input", updateCharCounter);
    function updateCharCounter() {
        charCounter.textContent = `${userInput.value.length}/200`;
    }

    // Functions
    function sendMessage() {
        const message = userInput.value.trim();
        if (!message) return;

        addMessage(message, "user");
        userInput.value = "";
        updateCharCounter();

        showTypingIndicator();

        fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: message,
                history: messageHistory
            })
        })
        .then(res => res.json())
        .then(data => {
            removeTypingIndicator();
            if (data.response) {
                addMessage(data.response, "bot");
            } else {
                addMessage("Sorry, I couldn’t think of a reply.", "bot");
            }
        })
        .catch(() => {
            removeTypingIndicator();
            addMessage("⚠️ Connection error.", "bot");
        });
    }

    function addMessage(text, sender) {
        const msgDiv = document.createElement("div");
        msgDiv.classList.add("message", sender + "-message");

        const avatar = document.createElement("img");
        avatar.src = sender === "user" ? "assets/images/user-avatar.png" : "assets/images/bot-avatar.png";
        avatar.classList.add("avatar");

        const content = document.createElement("div");
        content.classList.add("content");

        const p = document.createElement("p");
        p.textContent = text;

        const time = document.createElement("div");
        time.classList.add("timestamp");
        time.textContent = new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});

        content.appendChild(p);
        content.appendChild(time);

        msgDiv.appendChild(avatar);
        msgDiv.appendChild(content);

        messagesContainer.appendChild(msgDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        messageHistory.push({role: sender, content: text});
    }

    function showTypingIndicator() {
        if (isTyping) return;
        isTyping = true;
        const typing = document.createElement("div");
        typing.id = "typing-indicator";
        typing.classList.add("typing-indicator");
        typing.innerHTML = "<span></span><span></span><span></span>";
        messagesContainer.appendChild(typing);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function removeTypingIndicator() {
        const typing = document.getElementById("typing-indicator");
        if (typing) typing.remove();
        isTyping = false;
    }

    // Load saved theme
    if (localStorage.getItem("theme") === "dark") {
        document.body.classList.add("dark-mode");
    }
});
