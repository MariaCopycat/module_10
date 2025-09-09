const socket = new WebSocket('wss://echo-ws-service.herokuapp.com');
const chatWindow = document.getElementById('chatWindow');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const geoBtn = document.getElementById('geoBtn');

function addMessage(content, type = 'user') {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', type);
    if(typeof content === 'string') {
        msgDiv.textContent = content;
    } else {
        msgDiv.appendChild(content);
    }
    chatWindow.appendChild(msgDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function sendMessage() {
    const text = messageInput.value.trim();
    if (text === '') return;
    addMessage(text, 'user');
    socket.send(text);
    messageInput.value = '';
    messageInput.focus();
}

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') sendMessage();
});

socket.addEventListener('message', event => {
    let msg;
    try {
        msg = JSON.parse(event.data);
    } catch {
        msg = null;
    }
    if (msg && msg.type === 'geo') {
        addMessage(`Гео-сервер: координаты ${msg.latitude}, ${msg.longitude}`, 'server');
    } else {
        addMessage(event.data, 'server');
    }
});

geoBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
        alert('Геолокация не поддерживается вашим браузером');
        return;
    }
    geoBtn.disabled = true;
    geoBtn.textContent = 'Определение...';
    navigator.geolocation.getCurrentPosition(
    position => {
        geoBtn.disabled = false;
        geoBtn.textContent = 'Гео-локация';
        const { latitude, longitude } = position.coords;
        const link = document.createElement('a');
        link.href = `https://www.openstreetmap.org/#map=18/${latitude}/${longitude}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = 'Моя гео-локация';
        addMessage(link, 'user');
        const geoMessage = JSON.stringify({type: 'geo', latitude, longitude});
        socket.send(geoMessage);
    }, error => {
        geoBtn.disabled = false;
        geoBtn.textContent = 'Гео-локация';
        alert('Не удалось получить гео-локацию: ' + error.message);
    });
});