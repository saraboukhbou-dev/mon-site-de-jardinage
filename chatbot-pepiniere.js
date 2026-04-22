/* ============================================
   CHATBOT FLOTTANT - PÉPINIÈRE
   Instructions:
   1. Copiez ce fichier dans votre dossier site
   2. Ajoutez dans chaque page HTML, avant </body>:
      <script src="chatbot-pepiniere.js"></script>
   3. Remplacez YOUR_API_KEY par votre clé Anthropic
============================================ */

(function () {

 function getBotReply(text) {
  text = text.toLowerCase();

  // arrosage
  if (text.includes("arros") || text.includes("eau")) {
    return "💧 L’arrosage des plantes dépend de la saison. En général, 2 à 3 fois par semaine suffit en été, moins en hiver.";
  }

  // roses
  if (text.includes("rose")) {
    return "🌹 Les roses ont besoin de soleil, d’un arrosage modéré et d’une taille régulière pour bien fleurir.";
  }

  // arbres
  if (text.includes("arbre")) {
    return "🌳 Les arbres doivent être plantés dans un sol riche et arrosés régulièrement surtout pendant la croissance.";
  }

  // engrais
  if (text.includes("engrais") || text.includes("fertilis")) {
    return "🌿 Il est conseillé d’utiliser du compost ou un engrais naturel une fois par mois pour de meilleures plantes.";
  }

  // maladies
  if (text.includes("maladie") || text.includes("feuille") || text.includes("jaune")) {
    return "🐛 Les feuilles jaunes peuvent indiquer un manque d’eau, de nutriments ou une maladie. Il faut observer la plante.";
  }

  // default
  return "🌱 Désolé, je réponds uniquement aux questions liées au jardinage : arrosage, plantes, arbres, engrais et maladies.";
}
  const SYSTEM_PROMPT = `Tu es un assistant expert pour une pépinière marocaine. 
Tu réponds uniquement aux questions liées aux plantes, arbres, fleurs, semences, 
soins des plantes, jardinage, plantation, arrosage, engrais, maladies des plantes, 
et conseils saisonniers.
Si la question n'est pas liée à ce domaine, réponds poliment en darija ou français 
que tu ne réponds qu'aux questions sur les plantes et la pépinière.
Sois concis (2-4 phrases max), chaleureux. Tu peux mélanger darija et français.`;

  /* ---------- STYLES ---------- */
  const style = document.createElement("style");
  style.textContent = `
    #pep-fab {
      position: fixed;
      bottom: 28px;
      right: 28px;
      width: 58px;
      height: 58px;
      border-radius: 50%;
      background: #1D9E75;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99999;
      box-shadow: 0 4px 16px rgba(0,0,0,0.18);
      transition: transform 0.2s;
    }
    #pep-fab:hover { transform: scale(1.08); }
    #pep-fab svg { width: 28px; height: 28px; fill: white; }

    #pep-window {
      position: fixed;
      bottom: 100px;
      right: 28px;
      width: 340px;
      height: 480px;
      background: #ffffff;
      border-radius: 18px;
      border: 1px solid #e0e0e0;
      display: none;
      flex-direction: column;
      overflow: hidden;
      z-index: 99998;
      box-shadow: 0 8px 32px rgba(0,0,0,0.14);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }
    #pep-window.pep-open {
      display: flex;
      animation: pepSlideUp 0.22s cubic-bezier(.4,0,.2,1);
    }
    @keyframes pepSlideUp {
      from { opacity: 0; transform: translateY(20px) scale(0.95); }
      to   { opacity: 1; transform: translateY(0)  scale(1); }
    }

    #pep-header {
      background: #1D9E75;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    #pep-header .pep-av {
      width: 36px; height: 36px; border-radius: 50%;
      background: rgba(255,255,255,0.2);
      display: flex; align-items: center; justify-content: center;
    }
    #pep-header .pep-av svg { width: 20px; height: 20px; fill: white; }
    #pep-header .pep-title { color: white; font-size: 14px; font-weight: 600; }
    #pep-header .pep-sub { color: rgba(255,255,255,0.85); font-size: 12px; }

    #pep-msgs {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: #f9f9f9;
    }
    .pep-msg {
      max-width: 82%;
      padding: 9px 13px;
      font-size: 13.5px;
      line-height: 1.55;
      border-radius: 16px;
    }
    .pep-msg.bot {
      background: #ffffff;
      color: #222;
      border: 1px solid #ebebeb;
      border-radius: 4px 16px 16px 16px;
      align-self: flex-start;
    }
    .pep-msg.user {
      background: #1D9E75;
      color: white;
      border-radius: 16px 4px 16px 16px;
      align-self: flex-end;
    }
    .pep-msg.loading { opacity: 0.55; font-style: italic; }

    #pep-sugs {
      padding: 8px 10px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      background: #fff;
      border-top: 1px solid #f0f0f0;
      flex-shrink: 0;
    }
    .pep-sug {
      font-size: 12px;
      padding: 5px 10px;
      border: 1px solid #d4d4d4;
      border-radius: 20px;
      background: transparent;
      color: #555;
      cursor: pointer;
      font-family: inherit;
      transition: background 0.15s;
    }
    .pep-sug:hover { background: #f0faf5; color: #1D9E75; border-color: #1D9E75; }

    #pep-footer {
      display: flex;
      gap: 8px;
      padding: 10px 12px;
      border-top: 1px solid #f0f0f0;
      background: #fff;
      flex-shrink: 0;
    }
    #pep-input {
      flex: 1;
      padding: 8px 12px;
      border: 1px solid #ddd;
      border-radius: 10px;
      font-size: 13.5px;
      font-family: inherit;
      outline: none;
      color: #222;
      background: #fff;
    }
    #pep-input:focus { border-color: #1D9E75; }
    #pep-send {
      width: 36px; height: 36px;
      background: #1D9E75;
      border: none;
      border-radius: 10px;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      transition: opacity 0.15s;
    }
    #pep-send:hover { opacity: 0.85; }
    #pep-send svg { width: 16px; height: 16px; fill: white; }
  `;
  document.head.appendChild(style);

  /* ---------- HTML ---------- */
  const wrapper = document.createElement("div");
  wrapper.innerHTML = `
    <button id="pep-fab" title="Assistant Pépinière">
      <svg viewBox="0 0 24 24"><path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2-11 7l-2-2.5C10 3 15.5 2 17 8z"/></svg>
    </button>

    <div id="pep-window">
      <div id="pep-header">
        <div class="pep-av">
          <svg viewBox="0 0 24 24"><path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2-11 7l-2-2.5C10 3 15.5 2 17 8z"/></svg>
        </div>
        <div>
          <div class="pep-title">Assistant Pépinière</div>
          <div class="pep-sub">● En ligne</div>
        </div>
      </div>

      <div id="pep-msgs"></div>

      <div id="pep-sugs">
        <button class="pep-sug">Comment arroser mes rosiers ?</button>
        <button class="pep-sug">Arbres pour le Maroc ?</button>
        <button class="pep-sug">Engrais naturel ?</button>
        <button class="pep-sug">Quand planter en automne ?</button>
      </div>

      <div id="pep-footer">
        <input id="pep-input" type="text" placeholder="So2alek hna..." />
        <button id="pep-send">
          <svg viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/></svg>
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(wrapper);

  /* ---------- LOGIQUE ---------- */
  const fab     = document.getElementById("pep-fab");
  const win     = document.getElementById("pep-window");
  const msgsEl  = document.getElementById("pep-msgs");
  const inputEl = document.getElementById("pep-input");
  const sugsEl  = document.getElementById("pep-sugs");

  let isOpen = false;

  // Message de bienvenue
  addMsg("Mrhba bik! 🌱 Sa2lni 3la ay haja met3ellqa b plantes, soins, ou jardinage — mnshlha!", "bot");

  // Toggle
  fab.addEventListener("click", function () {
    isOpen = !isOpen;
    win.classList.toggle("pep-open", isOpen);
    fab.innerHTML = isOpen
      ? `<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`
      : `<svg viewBox="0 0 24 24"><path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2-11 7l-2-2.5C10 3 15.5 2 17 8z"/></svg>`;
    if (isOpen) inputEl.focus();
  });

  // Suggestions
  sugsEl.querySelectorAll(".pep-sug").forEach(function (btn) {
    btn.addEventListener("click", function () {
      inputEl.value = btn.textContent;
      sendMsg();
    });
  });

  // Envoi
  document.getElementById("pep-send").addEventListener("click", sendMsg);
  inputEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter") sendMsg();
  });

  function addMsg(text, role) {
    var d = document.createElement("div");
    d.className = "pep-msg " + role;
    d.textContent = text;
    msgsEl.appendChild(d);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return d;
  }

  async function sendMsg() {
    var text = inputEl.value.trim();
    if (!text) return;
    inputEl.value = "";
    sugsEl.style.display = "none";
    addMsg(text, "user");
    var loading = addMsg("...", "bot loading");

    try {
      var res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true"
        },
        body: JSON.stringify({
          model: "claude-haiku-4-5-20251001",
          max_tokens: 400,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: text }]
        })
      });
      var data = await res.json();
      loading.textContent = data.content?.[0]?.text || "Smah liya, 3awed jar.";
      loading.classList.remove("loading");
    } catch (err) {
      loading.textContent = "Mochkil tekniki — 3awed jar.";
      loading.classList.remove("loading");
    }
  }

})();