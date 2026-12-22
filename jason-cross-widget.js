/* Conversation directe avec Sarah — Solution Phone Mâcon (3 sites : solution-phone.fr, reparation-iphone-macon.fr, solution-accessoires.fr) */
(function () {
  if (
    document.querySelector(".evan-widget") ||
    document.querySelector(".sp-sebastien-mini") ||
    /(?:assistant-jason|assistant-sarah|concept-evan)\.html$/.test(location.pathname)
  ) {
    return;
  }

  var host = (location.hostname || "").replace(/^www\./, "");
  var isIphoneSite = host === "reparation-iphone-macon.fr";
  var isAccSite = host === "solution-accessoires.fr";
  var path = location.pathname || "/";
  var page = path.split("/").filter(Boolean).pop() || "";
  if (path.indexOf("/magasin/macon") !== -1) page = "magasin-macon";
  if (path.indexOf("/services/laptop-repair") !== -1) page = "solution-informatique.html";

  function detectPageModel() {
    var heroSel = document.getElementById("hero-model");
    if (heroSel && heroSel.value && heroSel.value.toLowerCase() !== "choisir") {
      var v = String(heroSel.value).trim();
      return /^iphone/i.test(v) ? v : "iPhone " + v;
    }
    var liveBox = document.getElementById("sp-android-live-pricing");
    if (liveBox && liveBox.getAttribute("data-display")) {
      return liveBox.getAttribute("data-display");
    }
    if (/^(?:reparation-)?iphone-/.test(page)) {
      var h1 = document.querySelector("main h1");
      if (h1) {
        var m = h1.textContent.replace(/^Réparation\s+/i, "").replace(/\s+à\s+Mâcon.*$/i, "").trim();
        if (m) return m;
      }
    }
    return "";
  }

  var detectedModel = detectPageModel();

  function buildGreetingAndStarters() {
    if (detectedModel) {
      return {
        label: detectedModel + " · Atelier Mâcon",
        greeting:
          "Bonjour ! Ici **Sarah**, l’assistante de Solution Phone au 21 rue Gambetta 👋 Vous regardez pour votre **" +
          detectedModel +
          "** : qu’est-ce qui lui arrive exactement ? Écrivez-moi, joignez une photo 📷 ou parlez au micro 🎙️, on regarde ça ensemble tout de suite !",
        starters: [
          { label: "Écran cassé sur mon " + detectedModel, value: "J’ai cassé l’écran de mon " + detectedModel + ", quel est le tarif ?" },
          { label: "Batterie / autonomie " + detectedModel, value: "Combien coûte le changement de batterie sur mon " + detectedModel + " ?" },
          { label: "Est-ce dispo aujourd’hui ?", value: "Avez-vous la pièce en stock aujourd’hui pour mon " + detectedModel + " ?" },
        ],
      };
    }
    if (isAccSite || /reconditionne|accessoire/.test(page)) {
      return {
        label: "Solution Accessoires · Mâcon",
        greeting:
          "Bonjour ! Ici **Sarah** 👋 Vous cherchez un **iPhone ou Samsung reconditionné** garanti 12 mois, le prix d’une reprise de votre ancien mobile ou un **film Hydrogel sur mesure** ? Dites-moi votre besoin ou votre budget !",
        starters: [
          { label: "Quels reconditionnés avez-vous en stock ?", value: "Quels iPhone ou Samsung reconditionnés avez-vous en vitrine aujourd’hui ?" },
          { label: "Combien reprenez-vous mon téléphone ?", value: "Combien pouvez-vous reprendre mon ancien téléphone ?" },
          { label: "Prix pose film Hydrogel", value: "Quel est le prix d’un film Hydrogel posé sur mesure ?" },
        ],
      };
    }
    if (/informatique|ordinateur|pc-mac|donnees|console|trottinette/.test(page)) {
      return {
        label: "Solution Informatique · Mâcon",
        greeting:
          "Bonjour ! Ici **Sarah** 👋 Un souci sur votre **PC, Mac, console PS5/Switch ou trottinette**, ou vous cherchez un ordinateur reconditionné ? Décrivez-moi le symptôme (ou envoyez une photo 📷), je vous dis franchement ce qu’on peut faire !",
        starters: [
          { label: "Mon PC est lent / bloqué", value: "Mon ordinateur est devenu très lent, que me conseillez-vous et à quel tarif ?" },
          { label: "Port HDMI PS5 / USB-C Switch", value: "Quel est le tarif et le délai pour réparer ma console PS5 ou Switch ?" },
          { label: "PC ou Mac reconditionnés en stock", value: "Avez-vous des PC portables ou MacBook reconditionnés en stock ?" },
        ],
      };
    }
    if (/suivi-reparation/.test(page)) {
      return {
        label: "Suivi Atelier en direct",
        greeting:
          "Bonjour ! Ici **Sarah** 👋 Donnez-moi votre numéro **REP-...** et les **4 derniers chiffres** de votre téléphone, je vérifie tout de suite sur l’établi si votre appareil est prêt !",
        starters: [
          { label: "Vérifier si mon téléphone est prêt", value: "Je voudrais savoir si ma réparation est terminée à l’atelier" },
          { label: "Ajouter un film Hydrogel avant retrait", value: "Pouvez-vous poser un film Hydrogel sur mon téléphone avant que je passe le récupérer ?" },
        ],
      };
    }
    return {
      label: "Comptoir Solution Phone · Mâcon",
      greeting:
        "Bonjour ! Ici **Sarah**, votre assistante Solution Phone (21 rue Gambetta) 👋 Dites-moi quel est votre appareil et ce qu’il vous fait — à l’écrit, en photo 📷 ou au micro 🎙️ — on fait le point ensemble comme en boutique !",
      starters: [
        { label: "Tarif pour réparer mon téléphone", value: "Bonjour Sarah, je voudrais connaître le tarif pour réparer mon téléphone" },
        { label: "Où en est ma réparation REP-... ?", value: "Où en est ma réparation déposée à l’atelier ?" },
        { label: "Voir les téléphones reconditionnés", value: "Quels téléphones reconditionnés avez-vous en vitrine actuellement ?" },
      ],
    };
  }

  var ctx = buildGreetingAndStarters();

  var oldCrispButton = document.getElementById("crispFloatBtn");
  if (oldCrispButton) oldCrispButton.remove();
  if (window.$crisp && Array.isArray(window.$crisp)) window.$crisp.push(["do", "chat:hide"]);

  var css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "/jason-widget.css?v=6";
  document.head.appendChild(css);

  var brainUrl = "https://v2.solution-phone.fr/api/public/jason-brain";
  var publicCatalogUrl = "https://v2.solution-phone.fr/api/public/catalog";
  var quoteRequestUrl = "https://v2.solution-phone.fr/api/public/quote-request";
  var tokenKey = "sp_sebastien_conv_token_v5";
  var historyKey = "sp_sebastien_conv_history_v5";
  var voicePrefKey = "sp_sebastien_voice_auto_v5";
  var replyCacheKey = "sp_sarah_reply_cache_v1";
  var catalogCacheKey = "sp_sarah_catalog_cache_v1";
  var fallbackLeadKey = "sp_sarah_fallback_lead_v1";
  var MAX_SENT_HISTORY_TURNS = 6;
  var MAX_STORED_HISTORY_TURNS = 8;
  var MAX_TURN_CHARS = 500;
  var REPLY_CACHE_TTL_MS = 10 * 60 * 1000;
  var CATALOG_CACHE_TTL_MS = 5 * 60 * 1000;

  var metricToken = "";
  var history = [];
  var pendingImageDataUrl = null;
  var voiceAutoEnabled = false;
  var memoryCatalogCache = null;
  var memoryCatalogTs = 0;

  try {
    metricToken = localStorage.getItem(tokenKey) || sessionStorage.getItem("jason_conversation_token") || "";
    voiceAutoEnabled = localStorage.getItem(voicePrefKey) === "1";
    var rawHist = localStorage.getItem(historyKey) || sessionStorage.getItem("jason_conversation_history_v2");
    if (rawHist) {
      var parsedHist = JSON.parse(rawHist);
      if (Array.isArray(parsedHist)) history = parsedHist.slice(-MAX_STORED_HISTORY_TURNS);
    }
  } catch (e) {}

  var metricOpened = false;
  var pollTimer = null;
  var pollCount = 0;
  var metricPage = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? "/audit-local/" + path.replace(/^\/+/, "")
    : (isIphoneSite ? "/reparation-iphone-macon" : isAccSite ? "/solution-accessoires" : "") + path;

  function saveState() {
    try {
      if (metricToken) localStorage.setItem(tokenKey, metricToken);
      localStorage.setItem(historyKey, JSON.stringify(history.slice(-MAX_STORED_HISTORY_TURNS)));
    } catch (e) {}
  }

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9+]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function hasPersonalData(value) {
    var raw = String(value || "");
    if (/@/.test(raw)) return true;
    if (/\brep[- ]?[a-z0-9]{3,}/i.test(raw)) return true;
    var digits = raw.replace(/\D+/g, "");
    return digits.length >= 8;
  }

  function buildReplyCacheId(question) {
    return (host || "sp") + "|" + normalizeText(detectedModel || "") + "|" + normalizeText(question);
  }

  function readCachedReply(question) {
    if (hasPersonalData(question)) return null;
    try {
      var raw = sessionStorage.getItem(replyCacheKey);
      if (!raw) return null;
      var map = JSON.parse(raw);
      var key = buildReplyCacheId(question);
      var hit = map && map[key];
      if (!hit || typeof hit.answer !== "string") return null;
      if (Date.now() - Number(hit.ts || 0) > REPLY_CACHE_TTL_MS) return null;
      return hit;
    } catch (e) {
      return null;
    }
  }

  function writeCachedReply(question, answer, quickReplies) {
    if (hasPersonalData(question) || hasPersonalData(answer) || !answer) return;
    try {
      var raw = sessionStorage.getItem(replyCacheKey);
      var map = raw ? JSON.parse(raw) : {};
      var keys = Object.keys(map || {});
      if (keys.length >= 30) {
        delete map[keys[0]];
      }
      map[buildReplyCacheId(question)] = {
        answer: answer,
        quick_replies: Array.isArray(quickReplies) ? quickReplies.slice(0, 4) : null,
        ts: Date.now(),
      };
      sessionStorage.setItem(replyCacheKey, JSON.stringify(map));
    } catch (e) {}
  }

  function trackMetric(event, metadata) {
    return fetch(brainUrl, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: event,
        conversation_token: metricToken || undefined,
        event_metadata: metadata || {},
        context: { page: metricPage, model: detectedModel || undefined, consent_to_store: false },
      }),
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && data.conversation_token) {
          metricToken = data.conversation_token;
          saveState();
        }
      })
      .catch(function () {});
  }

  function ensureMetricOpened() {
    if (!metricOpened) {
      metricOpened = true;
      trackMetric("assistant_opened", { source: "sebastien_live_twin", page: page || "home" });
    }
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c];
    });
  }

  function formatRichHtml(text) {
    var safe = escapeHtml(text);
    safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    var paragraphs = safe.split(/\n{2,}/);
    return paragraphs
      .map(function (block) { return "<p>" + block.replace(/\n/g, "<br>") + "</p>"; })
      .join("");
  }

  function speakFrench(text) {
    if (!("speechSynthesis" in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      var plain = String(text)
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/https?:\/\/\S+/g, "")
        .replace(/[👋📷🎙️🔊💬✉️✅🔧📦📋🔍📡]/g, "")
        .trim();
      if (!plain) return;
      var utter = new SpeechSynthesisUtterance(plain);
      utter.lang = "fr-FR";
      utter.rate = 1.03;
      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var frVoice =
        voices.find(function (v) { return /^fr/i.test(v.lang) && /am[ée]lie|audrey|marie|julie|virginie|celine|c[ée]line|google|premium|enhanced/i.test(v.name); }) ||
        voices.find(function (v) { return /^fr/i.test(v.lang); });
      if (frVoice) utter.voice = frVoice;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  }

  function compressImageFile(file, callback) {
    if (!file || !/^image\//i.test(file.type)) return;
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var maxSide = 1080;
        var w = img.width;
        var h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w >= h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        var canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        var ctx2d = canvas.getContext("2d");
        ctx2d.drawImage(img, 0, 0, w, h);
        var dataUrl = canvas.toDataURL("image/jpeg", 0.76);
        if (dataUrl.length > 540000) dataUrl = canvas.toDataURL("image/jpeg", 0.58);
        callback(dataUrl);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var directWaUrl =
    "https://wa.me/33783921884?text=" +
    encodeURIComponent("Bonjour Solution Phone, je viens de discuter avec Sarah depuis « " + ctx.label + " » : ");
  var directMailUrl =
    "mailto:contact@solution-phone.fr?subject=" +
    encodeURIComponent("Demande via Sarah — " + ctx.label);

  function buildDynamicWaUrl(questionText) {
    var detail = String(questionText || "").trim().slice(0, 220);
    var prefix = "Bonjour Solution Phone, je viens de discuter avec Sarah depuis « " + ctx.label + " »";
    return "https://wa.me/33783921884?text=" + encodeURIComponent(detail ? prefix + " : " + detail : prefix + " : ");
  }

  function openQuoteFallback(prefillText) {
    var summary = String(prefillText || "").trim();
    if (typeof window.SolutionPhoneOpenQuoteModal === "function") {
      toggle(false);
      window.SolutionPhoneOpenQuoteModal(summary || "Demande de devis via Sarah (" + ctx.label + ")");
      return;
    }
    var localForm =
      document.getElementById("demande-conseil") ||
      document.getElementById("hero-lead-form") ||
      document.getElementById("devis") ||
      document.querySelector("[data-sp-lead-form]");
    if (localForm && typeof localForm.scrollIntoView === "function") {
      toggle(false);
      localForm.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    window.location.href = "https://solution-phone.fr/forms/lead.html";
  }

  var root = document.createElement("aside");
  root.className = "evan-widget conversation-open";
  root.setAttribute("aria-label", "Discussion directe avec Sarah — Solution Phone Mâcon");
  root.innerHTML =
    '<input type="file" class="sp-jason-file-input" accept="image/*" hidden>' +
    '<div class="evan-widget-panel">' +
    '<div class="evan-widget-head">' +
    '<span class="evan-widget-avatar" aria-hidden="true"></span>' +
    '<div class="evan-widget-head-info">' +
    '<b><span class="evan-widget-live-dot"></span>Sarah · Solution Phone</b>' +
    "<span>Assistante atelier 24h/24 · Mâcon</span>" +
    "</div>" +
    ("speechSynthesis" in window
      ? '<button class="evan-widget-voice-toggle' +
        (voiceAutoEnabled ? " active" : "") +
        '" type="button" title="Activer / couper la voix de Sarah" aria-label="Voix de Sarah">' +
        (voiceAutoEnabled ? "🔊" : "🔈") +
        "</button>"
      : "") +
    '<button class="evan-widget-back" type="button" title="Nouvelle discussion" aria-label="Nouvelle discussion">↺</button>' +
    '<button class="evan-widget-close" type="button" aria-label="Fermer">×</button>' +
    "</div>" +
    '<div class="evan-widget-conversation">' +
    '<div class="sp-jason-thread" aria-live="polite"></div>' +
    '<div class="sp-jason-chips"></div>' +
    '<div class="sp-jason-composer">' +
    '<div class="sp-jason-photo-bar"><img alt="Photo jointe"><span>Photo prête à montrer à Sarah</span><button type="button" aria-label="Retirer la photo">×</button></div>' +
    '<form class="evan-widget-form' +
    (SpeechRec ? "" : " no-mic") +
    '">' +
    '<button type="button" class="sp-jason-cam-btn" title="Montrer une photo de votre appareil" aria-label="Joindre une photo">📷</button>' +
    (SpeechRec
      ? '<button type="button" class="sp-jason-mic-btn" title="Parler directement à Sarah au micro" aria-label="Parler au micro">🎙️</button>'
      : "") +
    '<input type="text" aria-label="Parler à Sarah" placeholder="Écrivez à Sarah' +
    (SpeechRec ? " ou cliquez sur 🎙️…" : " ou joignez une photo 📷…") +
    '">' +
    '<button type="submit" aria-label="Envoyer">→</button>' +
    "</form>" +
    '<div class="evan-widget-direct">' +
    '<a href="' +
    directWaUrl +
    '" target="_blank" rel="noopener">Passer sur WhatsApp</a>' +
    '<a href="tel:+33385330689">03 85 33 06 89</a>' +
    "<span>21 rue Gambetta · Mâcon</span>" +
    "</div>" +
    "</div>" +
    "</div>" +
    "</div>" +
    '<button class="evan-widget-launch" type="button" aria-expanded="false" aria-label="Parler à Sarah">' +
    '<span class="evan-widget-avatar" aria-hidden="true"></span><i></i>' +
    "<span><b>Parler à Sarah</b><small>Diagnostic · Tarifs · Voix 🎙️ · Photo</small></span>" +
    "</button>";

  document.body.appendChild(root);

  var fileInput = root.querySelector(".sp-jason-file-input");
  var launch = root.querySelector(".evan-widget-launch");
  var closeBtn = root.querySelector(".evan-widget-close");
  var backBtn = root.querySelector(".evan-widget-back");
  var voiceToggleBtn = root.querySelector(".evan-widget-voice-toggle");
  var form = root.querySelector(".evan-widget-form");
  var input = form.querySelector('input[type="text"]');
  var submitBtn = form.querySelector('button[type="submit"]');
  var camBtn = root.querySelector(".sp-jason-cam-btn");
  var micBtn = root.querySelector(".sp-jason-mic-btn");
  var photoBar = root.querySelector(".sp-jason-photo-bar");
  var threadEl = root.querySelector(".sp-jason-thread");
  var chipsEl = root.querySelector(".sp-jason-chips");
  var currentWaUrl = directWaUrl;
  var lastUserPrompt = "";
  var activeRecognition = null;

  if (voiceToggleBtn) {
    voiceToggleBtn.addEventListener("click", function () {
      voiceAutoEnabled = !voiceAutoEnabled;
      voiceToggleBtn.classList.toggle("active", voiceAutoEnabled);
      voiceToggleBtn.textContent = voiceAutoEnabled ? "🔊" : "🔈";
      try {
        localStorage.setItem(voicePrefKey, voiceAutoEnabled ? "1" : "0");
      } catch (e) {}
      if (!voiceAutoEnabled && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    });
  }

  function syncPhotoPreview() {
    camBtn.classList.toggle("has-photo", Boolean(pendingImageDataUrl));
    photoBar.classList.toggle("visible", Boolean(pendingImageDataUrl));
    var img = photoBar.querySelector("img");
    if (img && pendingImageDataUrl) img.src = pendingImageDataUrl;
  }

  camBtn.addEventListener("click", function () {
    ensureMetricOpened();
    fileInput.click();
  });

  photoBar.querySelector("button").addEventListener("click", function () {
    pendingImageDataUrl = null;
    fileInput.value = "";
    syncPhotoPreview();
  });

  fileInput.addEventListener("change", function () {
    var f = fileInput.files && fileInput.files[0];
    if (!f) return;
    compressImageFile(f, function (dataUrl) {
      pendingImageDataUrl = dataUrl;
      syncPhotoPreview();
      input.focus();
    });
  });

  if (micBtn && SpeechRec) {
    micBtn.addEventListener("click", function () {
      ensureMetricOpened();
      if (activeRecognition) {
        try { activeRecognition.stop(); } catch (e) {}
        return;
      }
      try {
        var rec = new SpeechRec();
        activeRecognition = rec;
        rec.lang = "fr-FR";
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        micBtn.classList.add("recording");
        var prevPlaceholder = input.placeholder;
        input.placeholder = "🎙️ Parlez à Sarah, je vous écoute…";
        var finalTranscript = "";
        rec.onresult = function (ev) {
          var interim = "";
          for (var i = ev.resultIndex; i < ev.results.length; i++) {
            if (ev.results[i].isFinal) {
              finalTranscript += ev.results[i][0].transcript;
            } else {
              interim += ev.results[i][0].transcript;
            }
          }
          input.value = (finalTranscript || interim).trim();
        };
        rec.onend = function () {
          micBtn.classList.remove("recording");
          input.placeholder = prevPlaceholder;
          activeRecognition = null;
          if (input.value.trim().length >= 2) {
            ask(input.value.trim());
          }
        };
        rec.onerror = function () {
          micBtn.classList.remove("recording");
          input.placeholder = prevPlaceholder;
          activeRecognition = null;
        };
        rec.start();
      } catch (e) {
        micBtn.classList.remove("recording");
        activeRecognition = null;
      }
    });
  }

  function scrollThread() {
    threadEl.scrollTop = threadEl.scrollHeight;
  }

  function appendBotMessage(rawText, isLiveHuman) {
    var row = document.createElement("div");
    row.className = "sp-jason-msg-row";
    var av = document.createElement("span");
    av.className = "sp-jason-mini-av";
    av.setAttribute("aria-hidden", "true");
    var bubble = document.createElement("div");
    bubble.className = "sp-jason-msg " + (isLiveHuman ? "sp-jason-msg--live" : "sp-jason-msg--bot");
    bubble.innerHTML =
      (isLiveHuman ? "<strong>👨‍🔧 L’équipe Solution Phone (depuis l’établi) :</strong>" : "") +
      formatRichHtml(rawText);
    if ("speechSynthesis" in window && rawText.length > 8) {
      var spk = document.createElement("button");
      spk.type = "button";
      spk.className = "sp-jason-speak-btn";
      spk.textContent = "🔊 Écouter";
      spk.addEventListener("click", function () {
        speakFrench(rawText);
      });
      bubble.appendChild(spk);
    }
    row.appendChild(av);
    row.appendChild(bubble);
    threadEl.appendChild(row);
    scrollThread();
    return row;
  }

  function appendQuoteBadge(reference) {
    if (!reference) return;
    var badge = document.createElement("div");
    badge.className = "sp-jason-quote-badge";
    badge.textContent = "✅ Bien noté au comptoir Solution Phone (réf. " + reference + ")";
    threadEl.appendChild(badge);
    scrollThread();
  }

  function appendUserMessage(htmlContent) {
    var row = document.createElement("div");
    row.className = "sp-jason-msg-row sp-jason-msg-row--user";
    var bubble = document.createElement("div");
    bubble.className = "sp-jason-msg sp-jason-msg--user";
    bubble.innerHTML = htmlContent;
    row.appendChild(bubble);
    threadEl.appendChild(row);
    scrollThread();
    return row;
  }

  function appendTypingRow(label) {
    var row = document.createElement("div");
    row.className = "sp-jason-msg-row";
    row.innerHTML =
      '<span class="sp-jason-mini-av" aria-hidden="true"></span>' +
      '<div class="sp-jason-msg sp-jason-msg--bot sp-jason-msg--typing">' +
      '<span class="sp-jason-dots"><i></i><i></i><i></i></span>' +
      "<span>" + escapeHtml(label) + "</span></div>";
    threadEl.appendChild(row);
    scrollThread();
    return row;
  }

  function renderChips(quickReplies, waUrl) {
    if (waUrl) currentWaUrl = waUrl;
    chipsEl.innerHTML = "";
    var list = Array.isArray(quickReplies) && quickReplies.length ? quickReplies : ctx.starters;
    list.slice(0, 4).forEach(function (item) {
      if (item.action === "whatsapp") {
        var a = document.createElement("a");
        a.className = "sp-jason-chip sp-jason-chip--wa";
        a.href = currentWaUrl;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = "💬 " + item.label;
        a.addEventListener("click", function () {
          trackMetric("whatsapp_clicked", { source: "sebastien_chip", page: page || "home" });
        });
        chipsEl.appendChild(a);
      } else if (item.action === "quote") {
        var q = document.createElement("button");
        q.type = "button";
        q.className = "sp-jason-chip";
        q.textContent = "📋 " + item.label;
        q.addEventListener("click", function () {
          openQuoteFallback(lastUserPrompt);
        });
        chipsEl.appendChild(q);
      } else if (item.action === "mail") {
        var m = document.createElement("a");
        m.className = "sp-jason-chip";
        m.href = directMailUrl;
        m.textContent = "✉️ " + item.label;
        chipsEl.appendChild(m);
      } else if (item.value) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "sp-jason-chip";
        b.textContent = item.label;
        b.addEventListener("click", function () {
          ask(item.value);
        });
        chipsEl.appendChild(b);
      }
    });
  }

  function stopPolling() {
    if (pollTimer) {
      clearTimeout(pollTimer);
      pollTimer = null;
    }
    pollCount = 0;
  }

  function startSebastienPolling() {
    stopPolling();
    if (!metricToken) return;
    var note = document.createElement("div");
    note.className = "sp-jason-relay-note";
    note.textContent = "📡 Signalé sur l’écran de l’atelier — si je suis devant le comptoir, je vous complète ici en direct.";
    threadEl.appendChild(note);
    scrollThread();

    function pollOnce() {
      pollCount += 1;
      fetch(brainUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ poll: true, conversation_token: metricToken }),
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          if (data && data.status === "answered" && data.answer) {
            stopPolling();
            if (note.parentNode) note.remove();
            appendBotMessage(data.answer, true);
            if (voiceAutoEnabled) speakFrench(data.answer);
            history.push({ role: "assistant", content: data.answer });
            saveState();
            return;
          }
          if (pollCount < 15) pollTimer = setTimeout(pollOnce, 8000);
        })
        .catch(function () {
          if (pollCount < 15) pollTimer = setTimeout(pollOnce, 10000);
        });
    }
    pollTimer = setTimeout(pollOnce, 6000);
  }

  function hydrateThread() {
    threadEl.innerHTML = "";
    if (history.length === 0) {
      appendBotMessage(ctx.greeting, false);
      renderChips(ctx.starters, currentWaUrl);
      return;
    }
    history.forEach(function (turn) {
      if (turn.role === "user") {
        appendUserMessage(escapeHtml(turn.content));
      } else {
        appendBotMessage(turn.content, false);
      }
    });
    renderChips(null, currentWaUrl);
  }

  var initializedThread = false;
  function toggle(force) {
    var open = typeof force === "boolean" ? force : !root.classList.contains("open");
    root.classList.toggle("open", open);
    launch.setAttribute("aria-expanded", String(open));
    if (open) {
      ensureMetricOpened();
      if (!initializedThread) {
        initializedThread = true;
        hydrateThread();
      }
      setTimeout(function () {
        input.focus();
      }, 80);
    } else if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function getInstantStaticReply(question) {
    if (hasPersonalData(question)) return null;
    var q = normalizeText(question);
    if (!q || q.length > 140) return null;
    if (/\b(?:iphone|samsung|galaxy|xiaomi|redmi|pixel|honor|oppo|huawei|ps5|switch|macbook)\b/.test(q) && /\b(?:prix|tarif|combien|ecran|batterie|vitre|connecteur|stock)\b/.test(q)) {
      return null;
    }
    if (/\b(?:horaires?|heures? d ouverture|ouvert aujourd|ferme le dimanche|journee continue)\b/.test(q)) {
      return {
        answer:
          "Nos horaires au **21 rue Gambetta à Mâcon** :\n\n• **Lundi** : 9h15–12h15 et 14h00–19h00\n• **Mardi au samedi** : **9h15–19h00 en journée continue** (sans rendez-vous)\n• **Dimanche** : fermé.",
        quick_replies: [
          { label: "Adresse & parking gratuit", value: "Où êtes-vous situés et où se garer ?" },
          { label: "Tarif réparation téléphone", value: "Quel est le tarif pour réparer mon téléphone ?" },
          { label: "Écrire sur WhatsApp", action: "whatsapp" },
        ],
      };
    }
    if (/\b(?:adresse|ou etes vous|ou se trouve|stationnement|parking|se garer|rue gambetta)\b/.test(q)) {
      return {
        answer:
          "Nous sommes au **21 rue Gambetta, 71000 Mâcon** (centre-ville, espaces Solution Phone, Solution Accessoires et Solution Informatique réunis).\n\n🚗 **Stationnement facile** : places gratuites **10 minutes juste devant le magasin** pour déposer ou récupérer votre appareil, **30 minutes gratuites** partout ailleurs en centre-ville et nombreux parkings à proximité.",
        quick_replies: [
          { label: "Voir les horaires", value: "Quels sont vos horaires d’ouverture ?" },
          { label: "Demander un devis gratuit", action: "quote" },
          { label: "Écrire sur WhatsApp", action: "whatsapp" },
        ],
      };
    }
    if (/\b(?:qualirepar|bonus reparation)\b/.test(q)) {
      return {
        answer:
          "Solution Phone est réparateur labellisé **QualiRépar**. **25 € sont déjà déduits** de nos tarifs de réparation de smartphone : grâce au Bonus Réparation QualiRépar quand la réparation est éligible, sans remise équivalente hors éligibilité.\n\nVous n’avez aucun dossier à remplir : tout est géré directement au comptoir.",
        quick_replies: [
          { label: "Tarif écran ou batterie", value: "Quel est le tarif pour remplacer mon écran ou ma batterie ?" },
          { label: "Demander un devis gratuit", action: "quote" },
          { label: "Écrire sur WhatsApp", action: "whatsapp" },
        ],
      };
    }
    if (/\bhydrogel\b/.test(q) && !/\brep\b/.test(q)) {
      return {
        answer:
          "Nous découpons et posons votre **film Hydrogel sur mesure en 5 minutes** au 21 rue Gambetta (toutes marques de smartphones, montres et tablettes) :\n\n• **Standard** : **10 € TTC**\n• **Renforcé anti-choc** : **20 € TTC**\n• **Anti-espion (confidentialité)** : **30 € TTC**",
        quick_replies: [
          { label: "Voir les reconditionnés", value: "Quels téléphones reconditionnés avez-vous en vitrine ?" },
          { label: "Horaires & parking", value: "Quels sont vos horaires et où se garer ?" },
          { label: "Écrire sur WhatsApp", action: "whatsapp" },
        ],
      };
    }
    return null;
  }

  function loadLivePublicCatalog() {
    if (memoryCatalogCache && Date.now() - memoryCatalogTs < CATALOG_CACHE_TTL_MS) {
      return Promise.resolve(memoryCatalogCache);
    }
    try {
      var raw = sessionStorage.getItem(catalogCacheKey);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.data && Date.now() - Number(parsed.ts || 0) < CATALOG_CACHE_TTL_MS) {
          memoryCatalogCache = parsed.data;
          memoryCatalogTs = Number(parsed.ts || Date.now());
          return Promise.resolve(parsed.data);
        }
      }
    } catch (e) {}

    return fetch(publicCatalogUrl)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && (data.prices || data.stock)) {
          memoryCatalogCache = data;
          memoryCatalogTs = Date.now();
          try {
            sessionStorage.setItem(catalogCacheKey, JSON.stringify({ ts: memoryCatalogTs, data: data }));
          } catch (e) {}
          return data;
        }
        return memoryCatalogCache;
      })
      .catch(function () {
        return memoryCatalogCache;
      });
  }

  function matchIphoneCatalogKey(normText) {
    var source = normText;
    if (!/\biphone\b/.test(source) && detectedModel && /^iphone/i.test(detectedModel)) {
      source = source + " " + normalizeText(detectedModel);
    }
    var rules = [
      { re: /\biphone\s*16\s*pro\s*max\b/, key: "16 Pro Max", label: "iPhone 16 Pro Max" },
      { re: /\biphone\s*16\s*pro\b/, key: "16 Pro", label: "iPhone 16 Pro" },
      { re: /\biphone\s*16\s*plus\b/, key: "16 Plus", label: "iPhone 16 Plus" },
      { re: /\biphone\s*16\s*e\b/, key: "16e", label: "iPhone 16e" },
      { re: /\biphone\s*16\b/, key: "16", label: "iPhone 16" },
      { re: /\biphone\s*15\s*pro\s*max\b/, key: "15 Pro Max", label: "iPhone 15 Pro Max" },
      { re: /\biphone\s*15\s*pro\b/, key: "15 Pro", label: "iPhone 15 Pro" },
      { re: /\biphone\s*15\s*plus\b/, key: "15 Plus", label: "iPhone 15 Plus" },
      { re: /\biphone\s*15\b/, key: "15", label: "iPhone 15" },
      { re: /\biphone\s*14\s*pro\s*max\b/, key: "14 Pro Max", label: "iPhone 14 Pro Max" },
      { re: /\biphone\s*14\s*pro\b/, key: "14 Pro", label: "iPhone 14 Pro" },
      { re: /\biphone\s*14\s*plus\b/, key: "14 Plus", label: "iPhone 14 Plus" },
      { re: /\biphone\s*14\b/, key: "14", label: "iPhone 14" },
      { re: /\biphone\s*13\s*pro\s*max\b/, key: "13 Pro Max", label: "iPhone 13 Pro Max" },
      { re: /\biphone\s*13\s*pro\b/, key: "13 Pro", label: "iPhone 13 Pro" },
      { re: /\biphone\s*13\s*mini\b/, key: "13 mini", label: "iPhone 13 mini" },
      { re: /\biphone\s*13\b/, key: "13", label: "iPhone 13" },
      { re: /\biphone\s*12\s*pro\s*max\b/, key: "12 Pro Max", label: "iPhone 12 Pro Max" },
      { re: /\biphone\s*12\s*mini\b/, key: "12 mini", label: "iPhone 12 mini" },
      { re: /\biphone\s*12\s*pro\b/, key: "12/12 PRO", label: "iPhone 12 Pro" },
      { re: /\biphone\s*12\b/, key: "12/12 PRO", label: "iPhone 12" },
      { re: /\biphone\s*11\s*pro\s*max\b/, key: "11 Pro Max", label: "iPhone 11 Pro Max" },
      { re: /\biphone\s*11\s*pro\b/, key: "11 Pro", label: "iPhone 11 Pro" },
      { re: /\biphone\s*11\b/, key: "11", label: "iPhone 11" },
      { re: /\biphone\s*(?:xs\s*max|xs|x)\b/, key: "X/XS/XS MAX", label: "iPhone X / XS / XS Max" },
      { re: /\biphone\s*xr\b/, key: "XR", label: "iPhone XR" },
      { re: /\biphone\s*se\b/, key: "SE 2020/2022", label: "iPhone SE" },
      { re: /\biphone\s*(?:7|8)\b/, key: "7/7+/8/8+", label: "iPhone 7 / 8" },
      { re: /\biphone\s*6s?\b/, key: "5S/SE/5C/6/6S/6S+", label: "iPhone 6 / 6S" },
    ];
    for (var i = 0; i < rules.length; i++) {
      if (rules[i].re.test(source)) return rules[i];
    }
    return null;
  }

  function findCatalogRow(rows, key) {
    if (!Array.isArray(rows) || !key) return null;
    var target = normalizeText(key);
    for (var i = 0; i < rows.length; i++) {
      if (normalizeText(rows[i] && rows[i].modele) === target) return rows[i];
    }
    for (var j = 0; j < rows.length; j++) {
      var cand = normalizeText(rows[j] && rows[j].modele);
      if (cand && (cand.indexOf(target) !== -1 || target.indexOf(cand) !== -1)) return rows[j];
    }
    return null;
  }

  function formatIphoneFallback(match, catalog, normQ) {
    var prices = (catalog && catalog.prices) || {};
    var screenRow = findCatalogRow(prices.screens, match.key);
    var battRow = findCatalogRow(prices.batteries, match.key);
    var wantsBattery = /\b(?:batterie|autonomie|charge plus|decharge)\b/.test(normQ);
    var wantsScreen = /\b(?:ecran|vitre|fissur|cass|tactile|affichage|oled|lcd)\b/.test(normQ);
    var showBoth = (!wantsBattery && !wantsScreen) || (wantsBattery && wantsScreen);

    var lines = ["Voici nos **tarifs TTC en direct de l’atelier** pour **" + match.label + "** (pièce, main-d’œuvre et garantie 6 mois incluses) :"];
    if ((wantsScreen || showBoth) && screenRow && Array.isArray(screenRow.prix)) {
      var sLabels = ["Compatible HD/LTPS", "LTPS Prime", "Hard OLED", "Soft OLED", "ReLife (origine reconditionnée)"];
      var sParts = [];
      for (var i = 0; i < sLabels.length; i++) {
        var val = Number(screenRow.prix[i]);
        if (val > 0) sParts.push("• **" + sLabels[i] + "** : **" + val + " € TTC**");
      }
      if (sParts.length) {
        lines.push("**Écran " + match.label + "** (100 % en stock permanent, réparé en moins d’1h sans RDV) :\n" + sParts.join("\n"));
      }
    }
    if ((wantsBattery || showBoth) && battRow && Array.isArray(battRow.prix)) {
      var bLabels = ["Compatible", "Compatible reconnue par l’iPhone", "Originale Apple"];
      var bParts = [];
      for (var k = 0; k < bLabels.length; k++) {
        var bVal = Number(battRow.prix[k]);
        if (bVal > 0) bParts.push("• **" + bLabels[k] + "** : **" + bVal + " € TTC**");
      }
      if (bParts.length) {
        lines.push("**Batterie " + match.label + "** :\n" + bParts.join("\n"));
      }
    }
    if (lines.length === 1) {
      return (
        "Pour votre **" +
        match.label +
        "**, tous nos écrans iPhone sont en stock permanent au **21 rue Gambetta à Mâcon** (réparation en moins d’1h sans rendez-vous). Cliquez sur **Demander un devis gratuit** ou **WhatsApp (07 83 92 18 84)** pour confirmer immédiatement le tarif exact de votre panne."
      );
    }
    lines.push(
      "25 € sont déjà déduits de nos tarifs de réparation de smartphone : grâce au Bonus Réparation QualiRépar quand la réparation est éligible, sans remise équivalente hors éligibilité."
    );
    return lines.join("\n\n");
  }

  function matchAndroidRow(catalog, normQ) {
    var rows = (catalog && catalog.prices && catalog.prices.android) || [];
    if (!Array.isArray(rows) || !rows.length) return null;
    var source = normQ + (detectedModel ? " " + normalizeText(detectedModel) : "");
    var best = null;
    var bestScore = 0;
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!row || !row.modele) continue;
      var mNorm = normalizeText(row.modele);
      var fullNorm = normalizeText((row.marque || "") + " " + row.modele);
      if (mNorm.length >= 3 && source.indexOf(mNorm) !== -1) {
        var score = mNorm.length + (source.indexOf(normalizeText(row.marque || "___")) !== -1 ? 10 : 0);
        if (score > bestScore) {
          bestScore = score;
          best = row;
        }
      } else if (fullNorm.length >= 5 && source.indexOf(fullNorm) !== -1 && fullNorm.length > bestScore) {
        bestScore = fullNorm.length;
        best = row;
      }
    }
    return best;
  }

  function formatAndroidFallback(row) {
    var title = ((row.marque ? row.marque + " " : "") + row.modele).trim();
    var items = [];
    function pushPrice(label, raw) {
      var txt = String(raw || "").trim();
      if (!txt || txt === "-" || txt === "0") return;
      items.push("• **" + label + "** : **" + (/€/.test(txt) ? txt : txt + " € TTC") + "**");
    }
    pushPrice("Écran compatible", row.ecran_compatible || row.ecran_compatible_incell);
    pushPrice("Écran OLED", row.ecran_compatible_oled);
    pushPrice("Écran Service Pack (origine constructeur)", row.ecran_service_pack);
    pushPrice("Batterie compatible", row.batterie_compatible);
    pushPrice("Batterie originale", row.batterie_originale);
    pushPrice("Connecteur de charge", row.connecteur);
    pushPrice("Vitre arrière", row.vitre_arriere);

    if (!items.length) {
      return (
        "Nous réparons bien le **" +
        title +
        "** à l’atelier Solution Phone (**21 rue Gambetta, Mâcon** — pièce en stock ou sur commande pour le lendemain, réparé en moins d’1h).\n\nCliquez sur **Demander un devis gratuit** ou écrivez-nous sur **WhatsApp (07 83 92 18 84)** : l’équipe vérifie la disponibilité immédiate et vous confirme le tarif TTC."
      );
    }
    return (
      "Voici nos **tarifs TTC catalogue** pour **" +
      title +
      "** au 21 rue Gambetta à Mâcon :\n\n" +
      items.join("\n") +
      "\n\n25 € sont déjà déduits de nos tarifs de réparation de smartphone : grâce au Bonus Réparation QualiRépar quand la réparation est éligible, sans remise équivalente hors éligibilité."
    );
  }

  function formatUsedStockFallback(catalog, normQ) {
    var used = (catalog && catalog.stock && catalog.stock.used) || [];
    if (!Array.isArray(used) || !used.length) {
      return "Nos **iPhone et Samsung reconditionnés** (contrôlés en atelier, batterie neuve ou ≥ 85 %, **garantie commerciale 12 mois**) sont exposés en vitrine au **21 rue Gambetta à Mâcon**. Écrivez-nous votre budget sur **WhatsApp (07 83 92 18 84)** ou ouvrez le formulaire de devis pour réserver un modèle 24h gratuitement.";
    }
    var wantsIphone = /\biphone\b/.test(normQ) && !/\bsamsung\b/.test(normQ);
    var wantsSamsung = /\bsamsung|galaxy\b/.test(normQ) && !/\biphone\b/.test(normQ);
    var budgetMatch = normQ.match(/(?:moins de|max|maximum|budget(?: de)?|sous)\s*(\d{2,4})/);
    var maxBudget = budgetMatch ? Number(budgetMatch[1]) : 0;

    var filtered = used.filter(function (item) {
      if (!item || !item.modele || !item.vente) return false;
      var m = normalizeText(item.modele);
      if (wantsIphone && m.indexOf("iphone") === -1) return false;
      if (wantsSamsung && m.indexOf("samsung") === -1 && m.indexOf("galaxy") === -1) return false;
      if (maxBudget > 0 && Number(item.vente) > maxBudget) return false;
      return true;
    });
    var list = (filtered.length ? filtered : used).slice(0, 5);
    var lines = list.map(function (item) {
      var details = [];
      if (item.stockage) details.push(item.stockage + " Go");
      if (item.couleur) details.push(item.couleur);
      if (item.grade) details.push("Grade " + item.grade);
      if (item.batterie) details.push("Batterie " + item.batterie + " %");
      return "• **" + item.modele + "** (" + details.join(" · ") + ") : **" + item.vente + " € TTC**";
    });
    return (
      "Voici des **smartphones reconditionnés actuellement en stock** en vitrine au 21 rue Gambetta à Mâcon (garantis 12 mois, transfert complet des données possible sur place pour 20 €) :\n\n" +
      lines.join("\n") +
      "\n\nVous pouvez réserver gratuitement un appareil 24h via **Demander un devis gratuit** ou sur **WhatsApp (07 83 92 18 84)**."
    );
  }

  function captureFallbackLeadIfPresent(cleanQuestion) {
    var recentText = history
      .slice(-4)
      .map(function (t) { return t.role === "user" ? t.content : ""; })
      .concat([cleanQuestion])
      .join(" | ");
    var phoneMatch = recentText.match(/(?:0|\+33[\s.-]?)[1-9](?:[\s.-]*\d{2}){4}/);
    var emailMatch = recentText.match(/[^\s@]+@[^\s@]+\.[^\s@]+/);
    if (!phoneMatch && !emailMatch) return Promise.resolve(null);

    var phone = phoneMatch ? phoneMatch[0].replace(/\s+/g, " ").trim() : "";
    var digits = phone.replace(/\D+/g, "");
    var email = emailMatch
      ? emailMatch[0].trim().toLowerCase()
      : "telephone-" + (digits || "client") + "@client-chat.solution-phone.fr";
    var dedupSig = digits + "|" + email + "|" + normalizeText(cleanQuestion).slice(0, 60);
    try {
      if (sessionStorage.getItem(fallbackLeadKey) === dedupSig) return Promise.resolve(null);
      sessionStorage.setItem(fallbackLeadKey, dedupSig);
    } catch (e) {}

    var payload = {
      name: "Client Chat Sarah" + (detectedModel ? " (" + detectedModel + ")" : ""),
      email: email,
      phone: phone || null,
      request:
        "[Chat Sarah 24/7" +
        (detectedModel ? " · " + detectedModel : "") +
        "] " +
        recentText.slice(0, 900),
      form_type: "main_quote",
      page: metricPage || "/",
    };

    return fetch(quoteRequestUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (res) {
        return res && res.received && res.reference ? res.reference : null;
      })
      .catch(function () {
        return null;
      });
  }

  function buildFreeCatalogFallbackAnswer(question, attachedImg) {
    var normQ = normalizeText(question);
    var instant = getInstantStaticReply(question);
    if (instant) return Promise.resolve(instant);

    return loadLivePublicCatalog().then(function (catalog) {
      var defaultChips = [
        { label: "Demander un devis gratuit", action: "quote" },
        { label: "Continuer sur WhatsApp", action: "whatsapp" },
        { label: "Horaires & parking gratuit", value: "Quels sont vos horaires et où se garer ?" },
      ];

      if (/\brep[- ]?[a-z0-9]{3,}/i.test(question) || /\b(?:suivi|ou en est ma reparation|mon telephone est pret|reparation terminee)\b/.test(normQ)) {
        return {
          answer:
            "Pour suivre votre dossier atelier **REP-...** :\n\n• Rendez-vous sur la page **Suivi réparation** (`solution-phone.fr/suivi-reparation.html`) avec votre numéro **REP-...** et les 4 derniers chiffres de votre téléphone ;\n• Ou envoyez votre numéro **REP-...** directement sur **WhatsApp au 07 83 92 18 84** / appelez le comptoir au **03 85 33 06 89**.",
          quick_replies: [
            { label: "Vérifier sur WhatsApp", action: "whatsapp" },
            { label: "Horaires de retrait", value: "Quels sont vos horaires d’ouverture ?" },
          ],
        };
      }

      if (/\b(?:reconditionn|occasion|vitrine|acheter un telephone|acheter un iphone|acheter un samsung)\b/.test(normQ)) {
        return {
          answer: formatUsedStockFallback(catalog, normQ),
          quick_replies: [
            { label: "Réserver / Devis gratuit", action: "quote" },
            { label: "Demander sur WhatsApp", action: "whatsapp" },
            { label: "Reprise ancien mobile", value: "Combien reprenez-vous mon ancien téléphone ?" },
          ],
        };
      }

      if (/\b(?:reprise|rachat|revendre|reprenez)\b/.test(normQ)) {
        return {
          answer:
            "Nous rachetons votre ancien smartphone **cash ou par virement immédiat**, ou en **déduction directe** sur l’achat d’un téléphone reconditionné (pièce d’identité obligatoire au comptoir, 21 rue Gambetta à Mâcon).\n\nIndiquez votre modèle, sa capacité et son état via **Demander un devis gratuit** ou sur **WhatsApp (07 83 92 18 84)** pour obtenir une estimation gratuite.",
          quick_replies: defaultChips,
        };
      }

      if (/\b(?:ps5|ps4|playstation|switch|nintendo|xbox|console|manette|hdmi)\b/.test(normQ)) {
        return {
          answer:
            "À l’espace **Solution Informatique (21 rue Gambetta, Mâcon)**, nous réparons les consoles **PS5, PS4, Nintendo Switch et Xbox** (port HDMI, connecteur USB-C, surchauffe, lecteur, joystick).\n\n⏱️ **Délai moyen : 48h** selon la panne — apportez simplement **la console et une manette** sans rendez-vous. Demandez votre devis gratuit ci-dessous ou sur **WhatsApp (07 83 92 18 84)**.",
          quick_replies: defaultChips,
        };
      }

      if (/\b(?:ordinateur|pc|macbook|imac|windows|ssd|virus|lent|donnees)\b/.test(normQ)) {
        return {
          answer:
            "Notre atelier **Solution Informatique (21 rue Gambetta, Mâcon)** prend en charge les **PC portables, PC fixes et MacBook / iMac** :\n\n• **Test sans démontage** : **0 € (gratuit)**\n• **Nettoyage virus / logiciels indésirables** : **15 € TTC**\n• **Transfert complet de données** : **20 € TTC**\n• **Délai moyen** : **24h** (SSD, réinstallation, écran, batterie, récupération de données).\n\nDécrivez votre modèle via **Demander un devis gratuit** ou sur **WhatsApp (07 83 92 18 84)**.",
          quick_replies: defaultChips,
        };
      }

      var iphoneMatch = matchIphoneCatalogKey(normQ);
      if (iphoneMatch) {
        return {
          answer: formatIphoneFallback(iphoneMatch, catalog, normQ),
          quick_replies: defaultChips,
        };
      }

      var androidRow = matchAndroidRow(catalog, normQ);
      if (androidRow) {
        return {
          answer: formatAndroidFallback(androidRow),
          quick_replies: defaultChips,
        };
      }

      if (/\b(?:samsung|galaxy|xiaomi|redmi|poco|pixel|honor|oppo|huawei|motorola|oneplus)\b/.test(normQ)) {
        return {
          answer:
            "Nous avons énormément d’écrans et batteries **Samsung et Android en stock** au 21 rue Gambetta à Mâcon, ou **sur commande pour le lendemain (réparé en moins d’1h)**.\n\n• **Test sans démontage** : **0 € (gratuit)** (diagnostic poussé avec démontage : 10 € ; démontage/remontage après chute : 20 €).\n\nIndiquez le modèle exact et votre numéro ici (ou cliquez sur **Demander un devis gratuit** / **WhatsApp 07 83 92 18 84**) pour recevoir le tarif TTC exact.",
          quick_replies: defaultChips,
        };
      }

      if (attachedImg) {
        return {
          answer:
            "J’ai bien votre message au comptoir **Solution Phone (21 rue Gambetta, Mâcon)** ! Pour qu’un technicien examine votre **photo** avec précision et vous confirme le tarif exact :\n\n• Envoyez votre photo en 1 clic sur **WhatsApp au 07 83 92 18 84** ;\n• Ou laissez votre **numéro de téléphone** ici dans le chat (ou via **Demander un devis gratuit**) pour qu’on vous rappelle rapidement.",
          quick_replies: defaultChips,
        };
      }

      return {
        answer:
          "Je vous renseigne 24h/24 depuis le catalogue **Solution Phone Mâcon (21 rue Gambetta)** :\n\n• **Écrans iPhone** : 100 % en stock permanent, réparés en **moins d’1h** sans RDV\n• **Samsung & Android** : large stock ou commande pour le lendemain\n• **Test gratuit (0 €)** sans démontage (diagnostic poussé 10 €, virus 15 €, transfert données 20 €)\n• **PC / Mac** : délai moyen **24h** · **Consoles PS5 / Switch** : **48h**\n\nÉcrivez-moi le **modèle exact de votre appareil** (ex. *écran iPhone 13*, *batterie Galaxy A54*, *reconditionnés*) ou laissez votre **numéro de téléphone** pour être rappelé !",
        quick_replies: [
          { label: "Demander un devis gratuit", action: "quote" },
          { label: "Écrire sur WhatsApp", action: "whatsapp" },
          { label: "Voir les reconditionnés", value: "Quels téléphones reconditionnés avez-vous en vitrine ?" },
          { label: "Horaires & parking", value: "Quels sont vos horaires et où se garer ?" },
        ],
      };
    });
  }

  function deliverAssistantReply(replyText, quickReplies, waUrl, quoteRef) {
    appendBotMessage(replyText, false);
    if (voiceAutoEnabled) speakFrench(replyText);
    if (quoteRef) appendQuoteBadge(quoteRef);
    history.push({ role: "assistant", content: replyText });
    saveState();
    renderChips(quickReplies, waUrl || currentWaUrl);
  }

  function ask(question) {
    var clean = String(question || "").trim();
    if (!clean && !pendingImageDataUrl) return;
    lastUserPrompt = clean;

    if (!pendingImageDataUrl && clean) {
      // 1. Garde anti-doublon immédiat (0 appel réseau / 0 quota)
      if (history.length >= 2) {
        var prevUser = history[history.length - 2];
        var prevBot = history[history.length - 1];
        if (
          prevUser &&
          prevBot &&
          prevUser.role === "user" &&
          prevBot.role === "assistant" &&
          normalizeText(prevUser.content) === normalizeText(clean)
        ) {
          if (!initializedThread) {
            initializedThread = true;
            hydrateThread();
          }
          toggle(true);
          input.value = "";
          return;
        }
      }

      // 2. Réponses statiques instantanées (horaires, adresse/parking, QualiRépar, Hydrogel — 0 quota)
      var instant = getInstantStaticReply(clean);
      if (instant) {
        if (!initializedThread) {
          initializedThread = true;
          hydrateThread();
        }
        toggle(true);
        input.value = "";
        appendUserMessage(escapeHtml(clean));
        history.push({ role: "user", content: clean });
        deliverAssistantReply(instant.answer, instant.quick_replies, buildDynamicWaUrl(clean), null);
        return;
      }

      // 3. Cache session 10 min sans données personnelles (0 quota)
      var cached = readCachedReply(clean);
      if (cached && cached.answer) {
        if (!initializedThread) {
          initializedThread = true;
          hydrateThread();
        }
        toggle(true);
        input.value = "";
        appendUserMessage(escapeHtml(clean));
        history.push({ role: "user", content: clean });
        deliverAssistantReply(cached.answer, cached.quick_replies, buildDynamicWaUrl(clean), null);
        return;
      }
    }

    proceedWithAsk(question);
  }

  function proceedWithAsk(question) {
    var attachedImg = pendingImageDataUrl;
    var clean = String(question || "").trim();
    if (!clean && attachedImg) {
      clean = "Regarde la photo de mon appareil : qu’en penses-tu et quel serait le tarif ?";
    }
    if (!clean) return;
    lastUserPrompt = clean;

    pendingImageDataUrl = null;
    fileInput.value = "";
    syncPhotoPreview();

    if (!initializedThread) {
      initializedThread = true;
      hydrateThread();
    }
    toggle(true);
    input.value = "";
    submitBtn.disabled = true;
    chipsEl.innerHTML = "";

    var userBubbleHtml =
      (attachedImg ? '<img class="sp-jason-user-thumb" src="' + attachedImg + '" alt="Photo envoyée">' : "") +
      escapeHtml(clean);
    appendUserMessage(userBubbleHtml);

    var typingRow = appendTypingRow(
      attachedImg ? "Sarah examine votre photo…" : "Sarah regarde les tarifs et le stock…"
    );

    var priorHistory = history.slice(-MAX_SENT_HISTORY_TURNS).map(function (turn) {
      return {
        role: turn.role === "assistant" ? "assistant" : "user",
        content: String(turn.content || "").slice(0, MAX_TURN_CHARS),
      };
    });
    history.push({ role: "user", content: attachedImg ? "[Photo envoyée] " + clean : clean });
    saveState();

    var dynamicWa = buildDynamicWaUrl(clean);

    fetch(brainUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: clean,
        image_data_url: attachedImg || undefined,
        conversation_token: metricToken || undefined,
        history: priorHistory,
        context: { page: metricPage, model: detectedModel || undefined, consent_to_store: false },
      }),
    })
      .then(function (r) {
        return r
          .json()
          .catch(function () { return {}; })
          .then(function (body) {
            return { ok: r.ok, status: r.status, body: body || {} };
          });
      })
      .then(function (res) {
        var data = res.body || {};
        if (data.conversation_token) metricToken = data.conversation_token;

        // Cas nominal (IA ou mode secours serveur V2 HTTP 200)
        if (res.ok && data.answer) {
          if (typingRow.parentNode) typingRow.remove();
          if (!attachedImg && !data.needs_expert && !data.quote_reference) {
            writeCachedReply(clean, data.answer, data.quick_replies);
          }
          deliverAssistantReply(data.answer, data.quick_replies, data.whatsapp_url || dynamicWa, data.quote_reference);
          if (data.needs_expert) {
            startSebastienPolling();
          }
          return;
        }

        // Mode de secours gratuit automatique sur quota atteint (429 / 503) ou réponse incomplète : JAMAIS de fausse erreur réseau
        return Promise.all([
          buildFreeCatalogFallbackAnswer(clean, attachedImg),
          captureFallbackLeadIfPresent(clean),
        ]).then(function (results) {
          if (typingRow.parentNode) typingRow.remove();
          var fallback = results[0];
          var leadRef = results[1];
          var finalAnswer = fallback.answer;
          if (leadRef) {
            finalAnswer += "\n\n📋 **Votre demande et vos coordonnées ont bien été transmises à l’équipe** : nous revenons vers vous très vite !";
          }
          if (!attachedImg && !leadRef) {
            writeCachedReply(clean, finalAnswer, fallback.quick_replies);
          }
          deliverAssistantReply(finalAnswer, fallback.quick_replies, dynamicWa, leadRef);
        });
      })
      .catch(function () {
        // Même en cas de vraie coupure réseau navigateur, on tente d'abord le mode secours catalogue/local avant d'orienter WhatsApp
        return Promise.all([
          buildFreeCatalogFallbackAnswer(clean, attachedImg),
          captureFallbackLeadIfPresent(clean),
        ])
          .then(function (results) {
            if (typingRow.parentNode) typingRow.remove();
            var fallback = results[0];
            var leadRef = results[1];
            deliverAssistantReply(fallback.answer, fallback.quick_replies, dynamicWa, leadRef);
          })
          .catch(function () {
            if (typingRow.parentNode) typingRow.remove();
            appendBotMessage(
              "La connexion directe est momentanément indisponible. Envoyez votre demande en 1 clic sur **WhatsApp (07 83 92 18 84)** ou appelez le comptoir au **03 85 33 06 89** (21 rue Gambetta, Mâcon).",
              false
            );
            renderChips(
              [
                { label: "Demander un devis gratuit", action: "quote" },
                { label: "Écrire à l’équipe sur WhatsApp", action: "whatsapp" },
              ],
              dynamicWa
            );
          });
      })
      .finally(function () {
        submitBtn.disabled = false;
        input.focus();
      });
  }

  function resetConversation() {
    stopPolling();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    history = [];
    pendingImageDataUrl = null;
    syncPhotoPreview();
    saveState();
    hydrateThread();
    setTimeout(function () { input.focus(); }, 80);
  }

  launch.addEventListener("click", function () { toggle(); });
  closeBtn.addEventListener("click", function () { toggle(false); });
  backBtn.addEventListener("click", resetConversation);

  document.querySelectorAll("[data-evan-question]").forEach(function (button) {
    button.addEventListener("click", function () {
      ask(button.getAttribute("data-evan-question"));
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    ask(input.value);
  });

  root.querySelector('a[href*="wa.me"]').addEventListener("click", function () {
    ensureMetricOpened();
    trackMetric("whatsapp_clicked", { source: "sebastien_widget_direct", page: page || "home" });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") toggle(false);
  });

  window.SolutionPhoneTalkToSarah = ask;
  window.SolutionPhoneTalkToSebastien = ask;
})();
