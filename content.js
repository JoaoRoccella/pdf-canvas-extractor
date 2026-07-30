chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'START_DOWNLOAD') {
    baixarPDFVirtualizado(request.delay);
    sendResponse({ status: 'started' });
  }
});

async function baixarPDFVirtualizado(delayMs) {
  const container = document.querySelector('.react-pdf__Document div[style*="overflow"]') 
                 || document.querySelector('div[style*="overflow: auto"]');

  if (!container) {
    alert("Não foi possível localizar a área de rolagem do PDF nesta página.");
    return;
  }

  const paginasBaixadas = new Set();
  let scrollAtual = 0;
  const passoScroll = 500;
  let tentativasSemNovasPaginas = 0;

  console.log("🚀 Extensão: Iniciando varredura e download por rolagem...");

  while (true) {
    container.scrollTop = scrollAtual;

    await new Promise(resolve => setTimeout(resolve, delayMs));

    const paginasVisiveis = document.querySelectorAll('.react-pdf__Page');

    for (const pagina of paginasVisiveis) {
      const numPagina = pagina.getAttribute('data-page-number');
      const canvas = pagina.querySelector('canvas');

      if (canvas && numPagina && !paginasBaixadas.has(numPagina)) {
        const imageUrl = canvas.toDataURL('image/png');
        
        const a = document.createElement('a');
        a.href = imageUrl;
        a.download = `pagina_${String(numPagina).padStart(3, '0')}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        paginasBaixadas.add(numPagina);
        console.log(`✅ Página ${numPagina} baixada com sucesso!`);
        
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    const fimDoDocumento = (container.scrollTop + container.clientHeight) >= (container.scrollHeight - 20);

    if (fimDoDocumento) {
      tentativasSemNovasPaginas++;
      if (tentativasSemNovasPaginas >= 2) {
        console.log("🎉 Final do documento alcançado!");
        alert(`Download concluído! Total de páginas capturadas: ${paginasBaixadas.size}`);
        break;
      }
    } else {
      tentativasSemNovasPaginas = 0;
    }

    scrollAtual += passoScroll;
  }
}