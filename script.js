(() => {
  const STORAGE_KEY = "hingelove_keepsake_v2";
  const LEGACY_STORAGE_KEY = "hingelove_keepsake_v1";

  const DEFAULT_STATE = {
    senderName: "Rai",
    partnerName: "Pritam",
    matchDate: "",
    notes: [
      {
        id: "seed-1",
        category: "Memory",
        text: "That moment Pritam sent me a like on Hinge and brought Chasma & Aloo together."
      },
      {
        id: "seed-2",
        category: "Bakchodi",
        text: "Zero filter, unlimited Chasma-Aloo inside jokes, and laughing over the dumbest things together."
      },
      {
        id: "seed-3",
        category: "Daily Gossip",
        text: "No matter how busy the day is, all daily life gossips go straight to my Aloo first."
      },
      {
        id: "seed-4",
        category: "Memory",
        text: "03:02:26 on our longest video call at 4 AM — talking nonstop until we both fell asleep together."
      }
    ],
    polaroids: [
      {
        id: "p-1",
        emoji: "💘",
        gradient: "linear-gradient(135deg, #fde2eb, #fbd0be)",
        caption: "Our First Date & First Meet ♥",
        image: "assets/first-date.jpg"
      },
      {
        id: "p-2",
        emoji: "🌙",
        gradient: "linear-gradient(145deg, #251a27, #3a2335)",
        caption: "Longest 3+ hr video call (03:02:26) & falling asleep together ♥",
        image: "assets/longest-videocall.jpg",
        contain: true
      },
      {
        id: "p-3",
        emoji: "🤪",
        gradient: "linear-gradient(145deg, #141917, #1f2623)",
        caption: "Ragebaiting me & handling me with love (😭😭🤌🏻)",
        image: "assets/ragebait-love.jpg",
        contain: true
      },
      {
        id: "p-4",
        emoji: "♾️",
        gradient: "linear-gradient(145deg, #101116, #1b1d24)",
        caption: "Creating memories each day & making you feel special ♥",
        image: "assets/feel-special.jpg",
        contain: true
      }
    ]
  };

  const SPARK_TOPICS = [
    "What is the funniest or pettiest gossip from your day today?",
    "If our Hinge chat became a movie, what would the title be?",
    "Rate today's bakchodi level from 1 to 10 and defend your answer.",
    "What is one tiny moment with me that still makes you smile randomly?",
    "Who is funnier on call — and why are you definitely going to say yourself?",
    "What is the next random memory we need to unlock together?"
  ];

  const REASONS = [
    "Since I met you, I genuinely feel special every single day — even on boring days, talking to my Aloo fixes everything.",
    "I never regret downloading Hinge, because every awkward swipe before you was just a detour to finding Pritam.",
    "If you hadn't sent me that like there, I might have missed meeting the best person in my life.",
    "Doing never-ending bakchodi as your Chasma with my favorite Aloo feels effortless — like I never have to hold back.",
    "Even when you ragebait me till I say 'Me bheri gussa', you immediately handle me with 😭😭🤌🏻 and a midnight video call.",
    "Creating memories with you each day and trying to make you feel special in every possible way — yes, my Aloo, you deserve every effort.",
    "Sharing daily life gossips with you turns the most ordinary Tuesday into my favorite part of the day.",
    "I just hope we stay forever like this — laughing harder, caring deeper, and making unlimited memories."
  ];

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      const migratedSender = !parsed.senderName || parsed.senderName === "Me" ? "Rai" : parsed.senderName;
      const migratedPartner = !parsed.partnerName || parsed.partnerName === "You" ? "Pritam" : parsed.partnerName;
      const polaroids = Array.isArray(parsed.polaroids) && parsed.polaroids.length === 4
        ? parsed.polaroids
        : structuredClone(DEFAULT_STATE.polaroids);
      if (polaroids[0] && !polaroids[0].image) {
        polaroids[0].image = DEFAULT_STATE.polaroids[0].image;
        if (
          polaroids[0].caption === "The Hinge like that started everything" ||
          polaroids[0].caption === "The Hinge like that brought Chasma & Aloo together"
        ) {
          polaroids[0].caption = DEFAULT_STATE.polaroids[0].caption;
        }
      }
      if (polaroids[1] && !polaroids[1].image) {
        polaroids[1].image = DEFAULT_STATE.polaroids[1].image;
        polaroids[1].gradient = DEFAULT_STATE.polaroids[1].gradient;
        polaroids[1].contain = true;
        if (polaroids[1].caption === "24/7 daily life gossip sessions") {
          polaroids[1].caption = DEFAULT_STATE.polaroids[1].caption;
        }
      }
      if (polaroids[2] && !polaroids[2].image) {
        polaroids[2].image = DEFAULT_STATE.polaroids[2].image;
        polaroids[2].gradient = DEFAULT_STATE.polaroids[2].gradient;
        polaroids[2].contain = true;
        if (
          polaroids[2].caption === "Unlimited bakchodi & non-stop laughs" ||
          polaroids[2].caption === "Unlimited bakchodi — Chasma & her Aloo"
        ) {
          polaroids[2].caption = DEFAULT_STATE.polaroids[2].caption;
        }
      }
      if (polaroids[3] && !polaroids[3].image) {
        polaroids[3].image = DEFAULT_STATE.polaroids[3].image;
        polaroids[3].gradient = DEFAULT_STATE.polaroids[3].gradient;
        polaroids[3].contain = true;
        if (polaroids[3].caption === "Making unlimited memories forever") {
          polaroids[3].caption = DEFAULT_STATE.polaroids[3].caption;
        }
      }
      const notes = Array.isArray(parsed.notes) && parsed.notes.length
        ? parsed.notes
        : structuredClone(DEFAULT_STATE.notes);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        senderName: migratedSender,
        partnerName: migratedPartner,
        notes,
        polaroids
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  let state = loadState();
  let reasonIndex = 0;
  let likeCount = 0;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors if user uploads oversized local images
    }
  }

  // DOM References
  const senderTextNodes = document.querySelectorAll(".sender-name-text");
  const partnerTextNodes = document.querySelectorAll(".partner-name-text");
  const senderInitialEl = document.getElementById("sender-initial");
  const partnerInitialEl = document.getElementById("partner-initial");
  const daysValueEl = document.getElementById("days-together-value");
  const daysLabelEl = document.getElementById("days-together-label");
  const letterDateEl = document.getElementById("letter-date");

  const hingeCard = document.getElementById("hinge-match-card");
  const matchStatusPill = document.getElementById("match-status-pill");
  const matchBanner = document.getElementById("match-banner");
  const replayMatchBtn = document.getElementById("replay-match-btn");
  const sendLoveBtn = document.getElementById("send-love-btn");

  const sparkTextEl = document.getElementById("spark-text");
  const randomPromptBtn = document.getElementById("random-prompt-btn");
  const gossipForm = document.getElementById("gossip-form");
  const noteCategoryEl = document.getElementById("note-category");
  const noteInputEl = document.getElementById("note-input");
  const notesListEl = document.getElementById("notes-list");

  const reasonNumberEl = document.getElementById("reason-number");
  const reasonQuoteEl = document.getElementById("reason-quote");
  const nextReasonBtn = document.getElementById("next-reason-btn");

  const polaroidGridEl = document.getElementById("polaroid-grid");

  const foreverYesBtn = document.getElementById("forever-yes-btn");
  const foreverResponseEl = document.getElementById("forever-response");

  // Modal Elements
  const modalBackdrop = document.getElementById("customize-modal");
  const openCustomizeBtn = document.getElementById("open-customize-btn");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const customizeForm = document.getElementById("customize-form");
  const inputSenderName = document.getElementById("input-sender-name");
  const inputPartnerName = document.getElementById("input-partner-name");
  const inputMatchDate = document.getElementById("input-match-date");
  const resetCustomBtn = document.getElementById("reset-custom-btn");

  function getInitial(name, fallback) {
    const cleaned = (name || "").trim();
    return cleaned ? cleaned[0].toUpperCase() : fallback;
  }

  function renderIdentity() {
    const sender = state.senderName.trim() || "Rai";
    const partner = state.partnerName.trim() || "Pritam";

    senderTextNodes.forEach((node) => {
      node.textContent = sender;
    });
    partnerTextNodes.forEach((node) => {
      node.textContent = partner;
    });

    senderInitialEl.textContent = getInitial(sender, "R");
    partnerInitialEl.textContent = getInitial(partner, "P");

    if (state.matchDate) {
      const matchedOn = new Date(`${state.matchDate}T00:00:00`);
      const now = new Date();
      const diffMs = now.getTime() - matchedOn.getTime();
      const diffDays = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

      if (!Number.isNaN(diffDays)) {
        daysValueEl.textContent = `${diffDays}+`;
        daysLabelEl.textContent = "Days since our Hinge match";
        const formatted = matchedOn.toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric"
        });
        letterDateEl.textContent = `Matched on ${formatted} — staying forever`;
        return;
      }
    }

    daysValueEl.textContent = "∞";
    daysLabelEl.textContent = "Memories in the making";
    letterDateEl.textContent = "From the day we matched — to forever";
  }

  function renderNotes() {
    notesListEl.innerHTML = "";
    state.notes.forEach((note) => {
      const li = document.createElement("li");
      li.className = "note-item";

      const contentWrap = document.createElement("div");
      const meta = document.createElement("span");
      meta.className = "note-meta";
      meta.textContent = note.category;

      const text = document.createElement("p");
      text.className = "note-text";
      text.textContent = note.text;

      contentWrap.append(meta, text);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "note-delete";
      delBtn.setAttribute("aria-label", "Remove note");
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", () => {
        state.notes = state.notes.filter((item) => item.id !== note.id);
        saveState();
        renderNotes();
      });

      li.append(contentWrap, delBtn);
      notesListEl.appendChild(li);
    });
  }

  function renderPolaroids() {
    polaroidGridEl.innerHTML = "";
    state.polaroids.forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "polaroid-card";

      const art = document.createElement("div");
      art.className = "polaroid-art";
      if (item.contain || item.image === "assets/longest-videocall.jpg") {
        art.classList.add("polaroid-art--contain");
      }
      art.style.background = item.gradient;

      if (item.image) {
        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.caption;
        art.appendChild(img);
      } else {
        const emoji = document.createElement("span");
        emoji.className = "polaroid-emoji";
        emoji.textContent = item.emoji;
        art.appendChild(emoji);
      }

      const caption = document.createElement("p");
      caption.className = "polaroid-caption";
      caption.contentEditable = "true";
      caption.spellcheck = false;
      caption.textContent = item.caption;
      caption.setAttribute("aria-label", `Edit memory caption ${index + 1}`);
      caption.addEventListener("blur", () => {
        const updated = caption.textContent.trim();
        if (updated) {
          item.caption = updated;
          saveState();
        } else {
          caption.textContent = item.caption;
        }
      });

      const uploadLabel = document.createElement("label");
      uploadLabel.className = "polaroid-upload-label";
      uploadLabel.textContent = item.image ? "Change photo 📷" : "+ Add photo";

      const uploadInput = document.createElement("input");
      uploadInput.type = "file";
      uploadInput.accept = "image/*";
      uploadInput.className = "polaroid-upload-input";
      uploadInput.addEventListener("change", (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            item.image = reader.result;
            item.contain = false;
            saveState();
            renderPolaroids();
          }
        };
        reader.readAsDataURL(file);
      });

      uploadLabel.appendChild(uploadInput);
      card.append(art, caption, uploadLabel);
      polaroidGridEl.appendChild(card);
    });
  }

  // Celebration Particle Canvas
  const canvas = document.getElementById("celebration-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let animFrameId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function launchCelebration(originX, originY, count = 42) {
    const colors = ["#9e2a55", "#d49b4b", "#e9638d", "#ff9ebd", "#6b1839"];
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 6.5;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        size: 6 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.014 + Math.random() * 0.012,
        isHeart: Math.random() > 0.38
      });
    }
    if (!animFrameId) {
      animateParticles();
    }
  }

  function drawHeart(x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    const s = size * 0.6;
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.4, s * 0.7, 0, s * 1.4);
    ctx.bezierCurveTo(s * 1.4, s * 0.7, s, -s * 0.4, 0, s * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.life -= p.decay;

      if (p.isHeart) {
        drawHeart(p.x, p.y, p.size, p.color, Math.max(0, p.life));
      } else {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size * 0.7, p.size * 0.7);
        ctx.restore();
      }
    });

    if (particles.length > 0) {
      animFrameId = requestAnimationFrame(animateParticles);
    } else {
      animFrameId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function triggerCardPop(statusText, bannerText) {
    hingeCard.classList.remove("pop");
    void hingeCard.offsetWidth;
    hingeCard.classList.add("pop");
    matchStatusPill.textContent = statusText;
    matchBanner.innerHTML = `<span class="match-banner-icon" aria-hidden="true">🥂</span><span>${bannerText}</span>`;
  }

  replayMatchBtn.addEventListener("click", () => {
    const rect = hingeCard.getBoundingClientRect();
    launchCelebration(rect.left + rect.width / 2, rect.top + rect.height / 2, 55);
    triggerCardPop("It's a Match! ✨", "Best decision ever — zero regrets!");
  });

  sendLoveBtn.addEventListener("click", () => {
    likeCount += 1;
    const rect = sendLoveBtn.getBoundingClientRect();
    launchCelebration(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
    triggerCardPop(`Matched +${likeCount} ♥`, `Extra like #${likeCount} sent!`);
  });

  randomPromptBtn.addEventListener("click", () => {
    const current = sparkTextEl.textContent;
    const choices = SPARK_TOPICS.filter((t) => t !== current);
    sparkTextEl.textContent = choices[Math.floor(Math.random() * choices.length)];
  });

  gossipForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = noteInputEl.value.trim();
    if (!text) return;

    state.notes.unshift({
      id: `note-${Date.now()}`,
      category: noteCategoryEl.value,
      text
    });
    saveState();
    renderNotes();
    noteInputEl.value = "";
  });

  nextReasonBtn.addEventListener("click", () => {
    reasonIndex = (reasonIndex + 1) % REASONS.length;
    reasonNumberEl.textContent = `#${String(reasonIndex + 1).padStart(2, "0")}`;
    reasonQuoteEl.textContent = REASONS[reasonIndex];
  });

  foreverYesBtn.addEventListener("click", () => {
    const rect = foreverYesBtn.getBoundingClientRect();
    launchCelebration(rect.left + rect.width / 2, rect.top + rect.height / 2, 70);
    foreverResponseEl.textContent = "Locked in forever: unlimited memories, endless bakchodi, and daily gossips anytime ♥";
  });

  // Modal Controls
  function openModal() {
    inputSenderName.value = state.senderName;
    inputPartnerName.value = state.partnerName;
    inputMatchDate.value = state.matchDate || "";
    modalBackdrop.hidden = false;
    inputSenderName.focus();
  }

  function closeModal() {
    modalBackdrop.hidden = true;
  }

  openCustomizeBtn.addEventListener("click", openModal);
  closeModalBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) closeModal();
  });

  customizeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.senderName = inputSenderName.value.trim() || "Rai";
    state.partnerName = inputPartnerName.value.trim() || "Pritam";
    state.matchDate = inputMatchDate.value || "";
    saveState();
    renderIdentity();
    closeModal();
  });

  resetCustomBtn.addEventListener("click", () => {
    state.senderName = DEFAULT_STATE.senderName;
    state.partnerName = DEFAULT_STATE.partnerName;
    state.matchDate = DEFAULT_STATE.matchDate;
    saveState();
    renderIdentity();
    closeModal();
  });

  // Background Music ("Duniyaa" — local MP3 if present, otherwise Apple Music preview stream, then YouTube fallback)
  const localAudioEl = document.getElementById("local-bg-audio");
  const bgMusicToggleBtn = document.getElementById("bg-music-toggle");
  const bgMusicLabelEl = document.getElementById("bg-music-label");
  const DUNIYAA_VIDEO_IDS = ["hVCYwwFwGEE", "TbkJ5HhFXdg", "ae6Q8-wkeCs"];
  const DUNIYAA_WATCH_URL = "https://youtu.be/hVCYwwFwGEE";

  let audioReady = false;
  let audioSourceTried = false;
  let ytPlayer = null;
  let playerReady = false;
  let isPlaying = false;
  let pendingPlay = false;
  let userPaused = false;
  let videoIndex = 0;
  let embedBlocked = false;

  function updateMusicUI(playing, customLabel) {
    isPlaying = playing;
    bgMusicToggleBtn.classList.toggle("is-playing", playing);
    bgMusicToggleBtn.setAttribute("aria-pressed", String(playing));
    if (customLabel) {
      bgMusicLabelEl.textContent = customLabel;
      return;
    }
    bgMusicLabelEl.textContent = playing ? "Playing \"Duniyaa\" · Pause" : "Play \"Duniyaa\"";
  }

  function playHtmlAudio() {
    if (!localAudioEl || !audioReady) return false;
    localAudioEl.volume = 0.75;
    localAudioEl
      .play()
      .then(() => {
        pendingPlay = false;
        updateMusicUI(true);
      })
      .catch(() => {
        updateMusicUI(false);
      });
    return true;
  }

  function tryPlayYouTube() {
    if (!playerReady || !ytPlayer) {
      pendingPlay = true;
      return;
    }
    ytPlayer.unMute();
    ytPlayer.setVolume(80);
    ytPlayer.playVideo();
  }

  function startBackgroundMusic() {
    if (userPaused || embedBlocked) return;
    if (audioReady) {
      playHtmlAudio();
      return;
    }
    if (playerReady && ytPlayer) {
      tryPlayYouTube();
      return;
    }
    pendingPlay = true;
  }

  function loadItunesDuniyaaPreview() {
    if (audioSourceTried) return;
    audioSourceTried = true;

    const callbackName = `__duniyaaItunesCb_${Date.now()}`;
    let settled = false;

    const cleanup = () => {
      try {
        delete window[callbackName];
      } catch {
        window[callbackName] = undefined;
      }
    };

    const fallbackToYouTube = () => {
      if (settled) return;
      settled = true;
      cleanup();
      loadYouTubeApi();
    };

    window[callbackName] = (data) => {
      if (settled) return;
      settled = true;
      cleanup();

      const results = Array.isArray(data?.results) ? data.results : [];
      const match =
        results.find((r) => /duniyaa/i.test(r.trackName || "") && /akhil/i.test(r.artistName || "") && r.previewUrl) ||
        results.find((r) => /duniyaa/i.test(r.trackName || "") && r.previewUrl) ||
        results.find((r) => Boolean(r.previewUrl));

      if (match && match.previewUrl && localAudioEl) {
        localAudioEl.src = match.previewUrl;
        localAudioEl.loop = true;
        localAudioEl.volume = 0.75;
        localAudioEl.load();
        audioReady = true;
        if (pendingPlay && !userPaused) {
          playHtmlAudio();
        }
      } else {
        loadYouTubeApi();
      }
    };

    const jsonpScript = document.createElement("script");
    jsonpScript.src = `https://itunes.apple.com/search?term=Duniyaa+Luka+Chuppi+Akhil&entity=song&limit=6&country=IN&callback=${callbackName}`;
    jsonpScript.onerror = fallbackToYouTube;
    document.head.appendChild(jsonpScript);

    setTimeout(fallbackToYouTube, 4500);
  }

  function initYouTubePlayer() {
    if (audioReady || !window.YT || !window.YT.Player || ytPlayer) return;
    const playerVars = {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      loop: 1,
      playlist: DUNIYAA_VIDEO_IDS[videoIndex],
      playsinline: 1,
      rel: 0
    };
    if (window.location.protocol.startsWith("http")) {
      playerVars.origin = window.location.origin;
    }

    ytPlayer = new window.YT.Player("yt-bg-player", {
      width: "200",
      height: "200",
      videoId: DUNIYAA_VIDEO_IDS[videoIndex],
      playerVars,
      events: {
        onReady: () => {
          playerReady = true;
          ytPlayer.unMute();
          ytPlayer.setVolume(80);
          if (pendingPlay && !userPaused) {
            ytPlayer.playVideo();
          }
        },
        onStateChange: (event) => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            pendingPlay = false;
            embedBlocked = false;
            updateMusicUI(true);
          } else if (event.data === window.YT.PlayerState.PAUSED) {
            updateMusicUI(false);
          } else if (event.data === window.YT.PlayerState.ENDED) {
            ytPlayer.playVideo();
          }
        },
        onError: () => {
          if (videoIndex + 1 < DUNIYAA_VIDEO_IDS.length) {
            videoIndex += 1;
            const nextId = DUNIYAA_VIDEO_IDS[videoIndex];
            if (pendingPlay || isPlaying) {
              ytPlayer.loadVideoById(nextId);
            } else {
              ytPlayer.cueVideoById(nextId);
            }
          } else {
            embedBlocked = true;
            pendingPlay = false;
            updateMusicUI(false, "Open \"Duniyaa\" ↗");
          }
        }
      }
    });
  }

  function loadYouTubeApi() {
    if (audioReady) return;
    if (window.YT && window.YT.Player) {
      initYouTubePlayer();
      return;
    }
    window.onYouTubeIframeAPIReady = initYouTubePlayer;
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }
  }

  if (localAudioEl) {
    localAudioEl.addEventListener("play", () => updateMusicUI(true));
    localAudioEl.addEventListener("pause", () => updateMusicUI(false));
    localAudioEl.addEventListener(
      "loadedmetadata",
      () => {
        audioReady = true;
        if (pendingPlay && !userPaused) {
          playHtmlAudio();
        }
      },
      { once: true }
    );
    localAudioEl.addEventListener(
      "error",
      () => {
        if (!audioSourceTried) {
          loadItunesDuniyaaPreview();
        }
      },
      { once: true }
    );
  } else {
    loadItunesDuniyaaPreview();
  }

  // Fallback timer if local audio probe hasn't settled quickly
  setTimeout(() => {
    if (!audioReady && !audioSourceTried) {
      loadItunesDuniyaaPreview();
    }
  }, 500);

  bgMusicToggleBtn.addEventListener("click", (event) => {
    event.stopPropagation();

    if (embedBlocked && !audioReady) {
      window.open(DUNIYAA_WATCH_URL, "_blank", "noopener,noreferrer");
      return;
    }

    if (audioReady && localAudioEl) {
      if (isPlaying) {
        userPaused = true;
        localAudioEl.pause();
      } else {
        userPaused = false;
        playHtmlAudio();
      }
      return;
    }

    if (playerReady && ytPlayer) {
      if (isPlaying) {
        userPaused = true;
        ytPlayer.pauseVideo();
      } else {
        userPaused = false;
        tryPlayYouTube();
      }
      return;
    }

    userPaused = false;
    pendingPlay = true;
    updateMusicUI(false, "Loading \"Duniyaa\"...");
    loadItunesDuniyaaPreview();
  });

  // Start background music cleanly on first click anywhere on the page
  document.addEventListener(
    "click",
    (event) => {
      if (bgMusicToggleBtn.contains(event.target)) return;
      startBackgroundMusic();
    },
    { once: true }
  );

  // Initial Render
  renderIdentity();
  renderNotes();
  renderPolaroids();
})();
