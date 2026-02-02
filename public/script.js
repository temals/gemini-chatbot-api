document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');
  const newChatButton = document.getElementById('new-chat-button');
  const converter = new showdown.Converter();

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userMessage = userInput.value.trim();

    if (!userMessage) {
      return;
    }

    addMessageToChatBox('user', userMessage);
    userInput.value = '';

    const thinkingMessage = addMessageToChatBox('bot', 'Thinking...');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation: [{ role: 'user', text: userMessage }],
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from server.');
      }

      const data = await response.json();

      if (data.result) {
        thinkingMessage.innerHTML = converter.makeHtml(data.result);
      } else {
        thinkingMessage.textContent = 'Sorry, no response received.';
      }
    } catch (error) {
      console.error('Error:', error);
      thinkingMessage.textContent = 'Failed to get response from server.';
    }
  });

  newChatButton.addEventListener('click', () => {
    chatBox.innerHTML = '';
  });

  function addMessageToChatBox(role, content) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', `${role}-message`);
    if (role === 'bot') {
      messageElement.innerHTML = converter.makeHtml(content);
    } else {
      messageElement.textContent = content;
    }
    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageElement;
  }
});