document.getElementById('btnStart').addEventListener('click', async () => {
  const delayVal = parseInt(document.getElementById('delay').value, 10) || 1500;
  const statusDiv = document.getElementById('status');

  statusDiv.textContent = 'Iniciando captura...';

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (tab) {
    chrome.tabs.sendMessage(tab.id, { action: 'START_DOWNLOAD', delay: delayVal }, (response) => {
      if (chrome.runtime.lastError) {
        statusDiv.style.color = '#dc3545';
        statusDiv.textContent = 'Erro: Recarregue a página e tente novamente.';
      } else {
        statusDiv.style.color = '#28a745';
        statusDiv.textContent = 'Processo rodando na página!';
      }
    });
  }
});