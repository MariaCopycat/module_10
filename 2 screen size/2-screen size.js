const btn = document.getElementById('screenSizeBtn');
btn.addEventListener('click', () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    alert(`Размер экрана:\nШирина: ${width}px\nВысота: ${height}px`);
});