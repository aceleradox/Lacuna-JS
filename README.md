# Lacuna - Central Inteligente & Automação 📺🧠

O **Lacuna** é uma plataforma inovadora e central de controle residencial voltada para automação de ambientes, setups de mídia e transmissões ("resenhas e revoadas"). A aplicação conta com um ecossistema misto: uma interface visual interativa (estilo Smart TV/Streaming) que pode ser alimentada por Inteligência Artificial em tempo real ou editada de forma offline através de um estúdio manual, conectando-se diretamente a um servidor local em Node.js rodando no PC.

---

## 🚀 Funcionalidades Principais

*   **Canvas TV (Tela Principal):** Workspace projetado para rodar dashboards de automação de luzes RGB, climatização, medidores de rede e overlays de streaming totalmente interativos.
*   **Assistente Lacuna AI Widget:** Janela de chat flutuante integrada diretamente aos modelos do Google Gemini, capaz de interpretar comandos de voz/texto e injetar códigos estruturados em HTML/Tailwind/JS diretamente dentro do Canvas.
*   **Editor Manual Offline:** Uma aba de desenvolvimento local que permite criar, modificar e injetar componentes de automação no Canvas sem depender de conexões de internet ou chaves de API.
*   **Injetor de Mídia (YouTube PiP):** Ferramenta integrada na barra superior para sobrepor transmissões ao vivo ou vídeos em uma janela flutuante Picture-in-Picture (PiP).
*   **Servidor Backend Local (Node.js):** Hub de controle REST API preparado para escutar as ações enviadas pelo Canvas e simular ou gerenciar hardware real conectado na mesma rede local.

---

## 🔒 Arquitetura de Segurança de Credenciais

Para evitar o vazamento acidental de credenciais sensíveis (chaves de API) no repositório público do GitHub, o projeto foi blindado com duas camadas de proteção:
1.  **Client-side Storage:** A chave de API do Google AI Studio fornecida pelo operador nunca é escrita no arquivo estático do código. Ela fica salva exclusivamente na memória de armazenamento local do seu próprio navegador (`localStorage`).
2.  **GitIgnore Isolado:** As pastas `node_modules/` e `config/` (onde ficam as definições de ambiente locais) estão devidamente declaradas no arquivo `.gitignore` e não são enviadas para a nuvem.

---

## 🛠️ Como Instalar e Rodar Após o `git clone`

Se você acabou de clonar este repositório em uma nova máquina, as pastas de dependências e de configuração local não estarão presentes. Siga os passos abaixo para reconfigurar o ecossistema em menos de 2 minutos:

### 1. Clonar o Repositório
Abra o seu terminal na pasta desejada e execute o comando:
```bash
git clone [https://github.com/seu-usuario/Lacuna-JS.git](https://github.com/seu-usuario/Lacuna-JS.git)
cd Lacuna-JS
