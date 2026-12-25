// Installed only inside the native companion, before the existing app loads.
(() => {
  if (location.origin !== "https://mathewdmoore.github.io"
      || !location.pathname.startsWith("/habla-ecuador/")
      || !window.webkit?.messageHandlers?.hablaSpeech) return;
  // Capture the existing hosted buttons before their browser-only handlers.
  // This ships in the signed app, so testing needs no hosted-page deployment.
  const clipboard = window.webkit.messageHandlers.hablaClipboard;
  if (clipboard) {
    let pasteRequest = 0;
    const reportPaste = text => {
      for (const id of ["#screenshot-status", "#quick-image-status", "#full-reader-image-status"]) {
        const node = document.querySelector(id);
        if (node) node.textContent = text;
      }
    };
    const sourceState = () => ["#translator-input", "#full-reader-source", "#source-language-select", "#target-language-select"]
      .map(id => document.querySelector(id)?.value || "").join("\u0000");
    for (const type of ["input", "change"]) document.addEventListener(type, () => { pasteRequest++; }, true);
    document.addEventListener("click", async event => {
      const button = event.target?.closest?.("#quick-paste-image, #paste-screenshot");
      if (!button) {
        if (event.target?.closest?.("#cancel-screenshot, #close-document")) pasteRequest++;
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      const request = ++pasteRequest, original = sourceState();
      if (typeof beginScreenshotImport !== "function" || typeof previewScreenshotText !== "function") {
        reportPaste("The image reader is still loading. Wait a moment, then tap Paste image again.");
        return;
      }
      if (typeof HablaScreenshot !== "undefined") HablaScreenshot.clear?.();
      const guard = beginScreenshotImport();
      reportPaste("Reading image text on your iPhone… Allow Paste if asked.");
      try {
        const result = await clipboard.postMessage({action:"recognizeImage"});
        if (request !== pasteRequest) return;
        if (original !== sourceState()) {
          reportPaste("Your text or language changed. Tap Paste image again when ready.");
          return;
        }
        if (result?.engine !== "apple-vision" || typeof result.text !== "string" ||
            !result.text.trim() || result.text.length > 200000 ||
            !Number.isFinite(result.confidence) || result.confidence < 65)
          throw new Error("The image text could not be read clearly. Your original text was kept. Try a closer photo with less glare.");
        if (!previewScreenshotText({text:result.text, name:"Pasted image", confidence:result.confidence}, guard)) {
          reportPaste("Your input changed. Your text was kept. Paste the image again when ready.");
          return;
        }
        reportPaste(result.excludedLines > 0
          ? "Image text recognized; unclear fragments were omitted. Check the words and translation before sharing."
          : "Image text recognized on your iPhone. Check the words and translation before sharing.");
      } catch (error) {
        if (request === pasteRequest) reportPaste(error?.message || String(error) || "Image paste failed. Try Choose photo.");
      }
    }, true);
  }

  // Keep camera controls beside the existing image actions rather than adding
  // a new translation screen. The native scanner returns TEXT only, and the
  // existing image import handles editable source + automatic translation.
  (() => {
    let pending = null, requestID = 0, button;
    const state = () => ["#translator-input", "#source-language-select", "#target-language-select"]
      .map(selector => document.querySelector(selector)?.value || "").join("\u0000");
    const report = message => {
      for (const selector of ["#quick-image-status", "#screenshot-status", "#full-reader-image-status"]) {
        const node = document.querySelector(selector);
        if (node) node.textContent = message;
      }
    };
    const install = () => {
      const actions = document.querySelector("#image-quick-actions");
      if (!actions || document.querySelector("#native-scan-camera")) return;
      button = document.createElement("button");
      button.type = "button";
      button.id = "native-scan-camera";
      button.textContent = "📷 Live AR / Cámara AR";
      button.setAttribute("aria-label", "Live AR translation; images stay on device, recognized text may use online translation");
      actions.prepend(button);
      button.addEventListener("click", () => {
        if (pending) return;
        if (typeof beginScreenshotImport !== "function" ||
            typeof previewScreenshotText !== "function") {
          report("Image translation is still loading. Try again in a moment.");
          return;
        }
        if (typeof HablaScreenshot !== "undefined") HablaScreenshot.clear?.();
        const guard = beginScreenshotImport();
        const id = "camera-" + (++requestID);
        pending = {id, guard, sourceState: state()};
        button.disabled = true;
        report("Live AR: point at text. Images stay on device; online mode sends recognized words.");
        try {
          window.webkit.messageHandlers.hablaSpeech.postMessage({action: "scan-camera", id,
            source: document.querySelector("#source-language-select")?.value || "en-US",
            target: document.querySelector("#target-language-select")?.value || "es-EC"});
        } catch {
          pending = null;
          button.disabled = false;
          report("Camera could not open. Choose a photo instead.");
        }
      });
      // Route the existing Live camera action to native VisionKit on iPhone,
      // rather than opening the slower browser camera behind it.
      const live = document.querySelector("#quick-live-camera");
      if (live) {
        button.hidden = true;
        live.textContent = "Live AR camera / Cámara AR";
        live.setAttribute("aria-label", "Live AR camera; online mode sends recognized words, never camera images");
        live.addEventListener("click", event => {
          event.preventDefault();
          event.stopImmediatePropagation();
          if (!pending) button.click();
        }, true);
      }
    };
    const cameraTranslationCache = new Map();
    const numericTokens = value => (value.match(/\d+(?:[.,]\d+)?/g) || []).map(x=>x.replace(",", ".")).sort().join("|");
    window.__hablaCameraLiveRequest = async payload => {
      const reply = result => {
        try {
          window.webkit.messageHandlers.hablaSpeech.postMessage({
            action: "camera-live-result", id: payload?.id, token: payload?.token, ...result
          });
        } catch { /* Camera may already be closed. */ }
      };
      if (!payload || typeof payload.id !== "string" || typeof payload.token !== "string" ||
          !Array.isArray(payload.items) || payload.items.length === 0 || payload.items.length > 4 ||
          payload.items.some(item => typeof item?.text !== "string" ||
            !item.text.trim() || item.text.length > 150)) {
        reply({error: "Camera text is not ready. Hold steady and try again."});
        return;
      }
      if (!pending || payload.id !== pending.id || state() !== pending.sourceState) {
        reply({error:"Camera session or language changed. Reopen Live AR."});
        return;
      }
      const session = pending;
      const current = () => pending === session && state() === session.sourceState;
      const source = document.querySelector("#source-language-select")?.value || "en-US";
      const target = document.querySelector("#target-language-select")?.value || "es-EC";
      if (!/^(en|es)-[A-Za-z]{2}$/.test(source) || !/^(en|es)-[A-Za-z]{2}$/.test(target)) {
        reply({error: "Choose English or Spanish in Translate first."});
        return;
      }
      if (typeof requestGeneralTranslation !== "function") {
        reply({error: "The translator is still loading. Try again shortly."});
        return;
      }
      const way = source.startsWith("en-") ? "en-ec" : "ec-en";
      const onDevice = typeof HablaOffline !== "undefined" && HablaOffline.shouldUse();
      // The cache key includes the language variety. Never silently pass a
      // Mexico translation to Ecuador or reverse the user's original words.
      const translateLine = async item => {
        const text = item.text.trim(), key = JSON.stringify([source, target, onDevice, text]);
        if (source.slice(0, 2) === target.slice(0, 2))
          return {source: text, translation: text};
        try {
          let promise = cameraTranslationCache.get(key);
          if (!promise) {
            promise = requestGeneralTranslation(text, way, {
              source, target, purpose: "everyday", onDevice, inputType: "image", isCurrent: current
            });
            cameraTranslationCache.set(key, promise);
            if (cameraTranslationCache.size > 160)
              cameraTranslationCache.delete(cameraTranslationCache.keys().next().value);
          }
          const translation = await promise;
          if (!current() || typeof translation !== "string" || !translation.trim())
            throw new Error("Empty translation");
          if (numericTokens(text) !== numericTokens(translation))
            throw new Error("Printed numbers changed; original retained.");
          if (translation.length > 400) throw new Error("Translation too long to overlay safely.");
          return {source: text, translation};
        } catch (error) {
          cameraTranslationCache.delete(key);
          const message = typeof translationErrorMessage === "function"
            ? translationErrorMessage(error).title
            : "Translation unavailable.";
          return {source: text, error: String(message).slice(0, 150)};
        }
      };
      // Small batches avoid flooding a limited translation provider on every
      // camera frame. No photo pixels are ever provided to this handler.
      const translations = await Promise.all(payload.items.map(translateLine));
      if (current()) reply({translations, target, note: onDevice ? "On-device draft" : "Online draft"});
      else reply({error:"Camera session or language changed."});
    };
    window.__hablaCameraScan = payload => {
      if (!pending || !payload || payload.id !== pending.id) return;
      const current = pending;
      pending = null;
      if (button) button.disabled = false;
      cameraTranslationCache.clear();
      if (payload.status === "cancelled") {
        report("Camera closed. Your existing words were kept. / Texto conservado.");
        return;
      }
      if (payload.status !== "ok") {
        report(payload.message || "Camera unavailable. Use Choose photo instead.");
        return;
      }
      if (state() !== current.sourceState) {
        report("Your source or language changed. Existing text was kept; scan again when ready.");
        return;
      }
      if (typeof payload.text !== "string" || !payload.text.trim() || payload.text.length > 20000) {
        report("No clear text detected. Try a closer view with better lighting.");
        return;
      }
      if (!previewScreenshotText({text: payload.text, name: "Camera scan"}, current.guard)) {
        report("Your text changed during scanning. Nothing was overwritten.");
        return;
      }
      report("Camera text recognized. Translation is being prepared; check the original words.");
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", install, {once: true});
    } else {
      install();
    }
  })();
  let nextID = 0;
  const sessions = new Map();
  let latestError = null;
  let songButton, songStatus, songResult;
  let songRequest = null;
  let songStartup = null;
  let nextSongRequest = 0;
  const songSession = () => [...sessions.values()].reverse().find(instance =>
    instance.continuous && instance._systemAudio && instance._started && !instance._finishing);
  function updateSongButton() {
    if (songButton) songButton.disabled = Boolean(songRequest || songStartup);
  }
  function clearSongStartup() {
    if (songStartup) clearTimeout(songStartup.timer);
    songStartup = null;
  }
  function requestSong(instance) {
    clearSongStartup();
    songRequest = {id:instance._id, requestId:`song-${++nextSongRequest}`};
    songResult.textContent = "";
    songStatus.textContent = "Identifying the song with Shazam… Listening and translation continue.";
    updateSongButton();
    try {
      window.webkit.messageHandlers.hablaSpeech.postMessage({action:"identify-song", ...songRequest});
    } catch {
      songRequest = null;
      songStatus.textContent = "Could not start song identification. Try again.";
      updateSongButton();
    }
  }
  function finishSongRequest(id) {
    if (songRequest?.id !== id && songStartup?.id !== id) return;
    clearSongStartup();
    songRequest = null;
    if (songStatus) songStatus.textContent = "Identification stopped. Your captured words are unchanged.";
  }
  function installSongIdentification(anchor) {
    if (!window.__hablaSongIdentificationSupported) return;
    const card = document.createElement("section");
    card.id = "native-song-identification";
    card.setAttribute("aria-label", "Song identification");
    card.style.cssText = "margin:12px 0;padding:12px;border:1px solid currentColor;border-radius:16px";
    songButton = document.createElement("button");
    songButton.id = "native-identify-song";
    songButton.type = "button";
    songButton.textContent = "Identify this song";
    songButton.style.cssText = "min-height:44px;width:100%";
    songStatus = document.createElement("p");
    songStatus.id = "native-song-status";
    songStatus.setAttribute("role", "status");
    songStatus.textContent = "Choose This iPhone's audio, then tap Identify this song. Paused capture resumes after you approve screen sharing. Uses Shazam's online catalog; no lyrics are fetched.";
    songResult = document.createElement("div");
    songResult.id = "native-song-result";
    songButton.addEventListener("click", () => {
      const instance = songSession();
      if (songRequest || songStartup) return;
      if (instance) { requestSong(instance); return; }
      // Paused capture is a normal state, not a reason for an inert button.
      // Reuse the app's Continue listening action so it retains captured words.
      const pending = [...sessions.values()].find(session => !session._finishing);
      if (pending && (!pending.continuous || !pending._systemAudio)) {
        songStatus.textContent = "Stop the current microphone capture, choose This iPhone's audio, then tap Identify this song.";
        return;
      }
      if (document.querySelector("#music-playback-source")?.value !== "system") {
        songStatus.textContent = "Choose This iPhone's audio under Music playback, then tap Identify this song. Other audio inputs are not supported for song identification yet.";
        return;
      }
      if (!pending && anchor.disabled) {
        songStatus.textContent = "Capture is finishing. Wait for Continue listening, then tap Identify this song again.";
        return;
      }
      const startup = {id:pending?._id ?? null};
      songStartup = startup;
      startup.timer = setTimeout(() => {
        if (songStartup !== startup) return;
        clearSongStartup();
        songStatus.textContent = "Audio capture has not started. Approve screen sharing or check iPhone speech below, then tap Identify this song again.";
        updateSongButton();
      }, 45000);
      songStatus.textContent = "Starting this iPhone's audio… approve screen sharing if asked. Song identification begins when capture starts.";
      updateSongButton();
      try {
        // Do not toggle an already-starting/restarting capture off.
        if (!pending && anchor.getAttribute("aria-pressed") !== "true") anchor.click();
      } catch {
        clearSongStartup();
        songStatus.textContent = "Could not start audio capture. Check iPhone speech below, then try again.";
        updateSongButton();
      }
    });
    card.append(songButton, songStatus, songResult);
    anchor.parentElement.after(card);
    updateSongButton();
  }
  function receiveSong(message) {
    if (!songRequest || message.id !== songRequest.id || message.requestId !== songRequest.requestId) return;
    songRequest = null;
    if (message.status === "matched" && typeof message.title === "string" && message.title.trim()) {
      songStatus.textContent = "Song identified by Shazam. This match does not verify captured words or translation.";
      const title = document.createElement("p");
      title.textContent = message.title;
      const artist = document.createElement("p");
      artist.textContent = typeof message.artist === "string" ? message.artist : "Artist unavailable";
      songResult.append(title, artist);
      // Native metadata never becomes HTML or an unrestricted navigable URL.
      if (typeof message.url === "string" && /^https:\/\/(?:www\.)?shazam\.com\//i.test(message.url)) {
        const link = document.createElement("a");
        link.href = message.url;
        link.textContent = "View on Shazam";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        songResult.append(link);
      }
    } else {
      songStatus.textContent = typeof message.message === "string" ? message.message : "No song identified. Try another passage.";
    }
    updateSongButton();
  }
  const syncSystemAudioFlag = () => { window.__hablaSystemAudioCaptureActive = [...sessions.values()].some(instance => instance._systemAudio); };
  let detailText = "Native bridge ready. Tap the microphone and speak a short sentence first.";
  let panel, detail, modeSelect;
  function setDetail(text, failed = false) {
    detailText = text;
    if (detail) detail.textContent = text;
    if (panel && failed) {
      panel.open = true;
      const options = panel.closest?.("#native-music-options");
      if (options) options.open = true;
    }
  }
  // Keep the existing editors and handlers; only move their DOM nodes together.
  // Injected by the prototype so the hosted release does not need a deployment.
  function installTranslationWorkspace() {
    const inputCard = document.querySelector("#translator-input")?.closest?.(".input-card");
    const result = document.querySelector("#translation-result");
    const preview = document.querySelector("#music-live-preview");
    if (!inputCard || !result || !preview || document.querySelector("#native-translation-workspace")) return;
    const workspace = document.createElement("section");
    workspace.id = "native-translation-workspace";
    workspace.setAttribute("aria-label", "Source and translation");
    const sourceLabel = document.createElement("span");
    sourceLabel.className = "native-source-label";
    sourceLabel.textContent = "Full source text";
    inputCard.prepend(sourceLabel);
    inputCard.before(workspace);
    const emptyTarget = document.createElement("section");
    emptyTarget.id = "native-empty-translation";
    emptyTarget.setAttribute("aria-label", "Translation");
    const targetLabel = document.createElement("p");
    targetLabel.className = "result-label";
    targetLabel.textContent = "Translation";
    const targetHint = document.createElement("p");
    targetHint.className = "native-empty-hint";
    targetHint.textContent = "Your translation will appear here.";
    emptyTarget.append(targetLabel, targetHint);
    workspace.append(inputCard, emptyTarget, result, preview);
    // The hosted app hides empty results. Reserve the target area until a real
    // full translation or paired live passage takes its place; never fake output.
    const syncEmptyTarget = () => { emptyTarget.hidden = !result.hidden || !preview.hidden; };
    syncEmptyTarget();
    const targetObserver = new MutationObserver(syncEmptyTarget);
    targetObserver.observe(result, {attributes:true, attributeFilter:["hidden"]});
    targetObserver.observe(preview, {attributes:true, attributeFilter:["hidden"]});
    const missing = document.querySelector("#no-result");
    if (missing) workspace.append(missing);
    // Keep full-text playback/editing tools available without stretching the pair.
    const tools = document.createElement("details");
    tools.className = "native-translation-tools";
    const summary = document.createElement("summary");
    summary.textContent = "Playback & translation notes";
    tools.append(summary);
    for (const node of [...result.children]) {
      if (!node.matches(".result-label, #natural-result, #inline-translation-alternatives")) tools.append(node);
    }
    result.append(tools);
    const style = document.createElement("style");
    style.textContent = `
      #native-translation-workspace {margin:12px 0;border:1px solid var(--line);border-radius:20px;background:white;overflow:hidden;}
      #native-translation-workspace > .input-card {margin:0;border:0;border-radius:0;box-shadow:none;padding:12px 14px 50px;}
      .native-source-label {display:block;margin-bottom:6px;color:var(--green);font-size:12px;font-weight:600;}
      #native-translation-workspace #translator-input {display:block;box-sizing:border-box;height:clamp(80px,14svh,140px);min-height:80px;max-height:22svh;overflow:auto;font-size:18px;font-weight:400;}
      #native-empty-translation {box-sizing:border-box;min-height:140px;min-height:18svh;padding:12px 14px;background:var(--green);color:white;}
      #native-empty-translation[hidden] {display:none;}
      #native-empty-translation .native-empty-hint {margin:12px 0 0;font-size:18px;font-weight:400;line-height:1.4;opacity:.8;}
      #native-translation-workspace > #translation-result {margin:0;border-radius:0;padding:12px 14px;}
      #native-translation-workspace #natural-result {max-height:24svh;overflow:auto;padding:4px 0;font-size:19px;font-weight:400;}
      #native-translation-workspace > .music-live-preview {margin:0;padding:12px 14px;border:0;border-top:1px solid var(--line);border-radius:0;}
      #native-translation-workspace #music-live-source {max-height:14svh;overflow:auto;margin:6px 0;padding-bottom:8px;font-size:18px;font-weight:400;line-height:1.4;}
      #native-translation-workspace #music-live-draft {display:block;box-sizing:border-box;height:14svh;min-height:80px;max-height:22svh;overflow:auto;font-size:18px;font-weight:400;line-height:1.4;}
      .native-translation-tools {margin-top:8px;}
      .native-translation-tools > summary {min-height:44px;display:list-item;align-content:center;font-size:12px;cursor:pointer;}
      #native-translation-workspace > #no-result {margin:0;border-radius:0;}
      #native-translation-workspace textarea:focus-visible, #native-translation-workspace #music-live-source:focus-visible {outline:2px solid var(--green);outline-offset:-2px;}
    `;
    document.head.append(style);
    // Scrollable captured passages remain reachable with a hardware keyboard.
    document.querySelector("#music-live-source").tabIndex = 0;
  }
  function installMusicWorkspace() {
    const music = document.querySelector("#music-view");
    const translate = document.querySelector("#translate-panel");
    const capture = document.querySelector(".music-capture");
    const workspace = document.querySelector("#native-translation-workspace");
    const languages = document.querySelector(".language-picker-row");
    const openView = window.openView;
    // Older/standalone pages keep their working layout if a required hook is absent.
    if (!music || !translate || !capture || !workspace || !languages
        || typeof openView !== "function" || typeof window.setMode !== "function"
        || typeof window.renderMusic !== "function" || document.querySelector("#native-music-workspace")) return;
    const musicWorkspace = document.createElement("section");
    musicWorkspace.id = "native-music-workspace";
    musicWorkspace.setAttribute("aria-label", "Listen and translate music");
    const editors = document.createElement("div");
    musicWorkspace.append(editors);
    const musicTitle = document.querySelector("#music-title");
    if (musicTitle) musicTitle.textContent = "Listen & translate";

    // Retain every original player, source/license link and culture section.
    const explore = document.createElement("details");
    explore.id = "native-music-explore";
    explore.className = "compact-info";
    const exploreTitle = document.createElement("summary");
    exploreTitle.textContent = "Explore recordings & culture";
    explore.append(exploreTitle);
    for (const child of [...music.children]) {
      if (!child.matches(".view-heading")) explore.append(child);
    }
    music.append(musicWorkspace, explore);

    // Only settings/help collapse. Stop, Identify and live status remain visible.
    const options = document.createElement("details");
    options.id = "native-music-options";
    options.className = "compact-info";
    const optionsTitle = document.createElement("summary");
    optionsTitle.textContent = "Listening options & help";
    options.append(optionsTitle);
    for (const child of [...capture.children]) {
      if (child.matches("label, details")) options.append(child);
    }
    const setup = document.createElement("p");
    setup.textContent = "Choose your audio source and live translation preferences in Listening options.";
    setup.className = "native-music-hint";
    capture.prepend(setup);
    capture.append(options);
    musicWorkspace.append(capture);

    // Move the same editors rather than cloning IDs, handlers or editable drafts.
    const shared = [languages, workspace, document.querySelector("#spanish-context"),
      document.querySelector(".english-comparison")].filter(Boolean).map(node => {
      const home = document.createComment("shared translation editor");
      node.before(home);
      return {node, home};
    });
    const restoreEditors = () => shared.forEach(({node, home}) => home.after(node));
    window.openView = id => {
      if (id !== "music-view") {
        if (id === "translator-view") restoreEditors();
        return openView(id);
      }
      // The hosted router cancels capture on every non-Translate destination.
      // Enter through its existing Translate route to retain the current session,
      // then select Music. Other destinations retain their normal stop behavior.
      window.setMode("translate");
      openView("translator-view");
      shared.forEach(({node}) => editors.append(node));
      document.querySelectorAll(".view").forEach(view => view.classList.toggle("active", view === music));
      document.querySelectorAll(".bottom-nav button").forEach(button =>
        button.classList.toggle("active", button.dataset.open === "music-view"));
      window.renderMusic();
    };
    const shortcuts = document.createElement("div");
    shortcuts.id = "native-translate-shortcuts";
    const musicLink = document.createElement("button");
    musicLink.type = "button";
    musicLink.textContent = "Music listening →";
    musicLink.addEventListener("click", () => window.openView("music-view"));
    const speechLink = document.createElement("button");
    speechLink.type = "button";
    speechLink.textContent = "Speech settings";
    speechLink.addEventListener("click", () => {
      window.openView("music-view");
      options.open = true;
      panel.open = true;
      options.scrollIntoView({block:"start"});
    });
    shortcuts.append(musicLink, speechLink);
    workspace.after(shortcuts);

    // Keep imports close at hand without several help panels above the editors.
    const imports = document.querySelector('[aria-label="Document translation"]');
    if (imports) {
      const importTools = document.createElement("details");
      importTools.id = "native-import-tools";
      importTools.className = "compact-info";
      const importTitle = document.createElement("summary");
      importTitle.textContent = "Import document or image";
      importTools.append(importTitle);
      imports.before(importTools);
      importTools.append(imports);
    }
    const style = document.createElement("style");
    style.textContent = `
      #native-translate-shortcuts {display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;}
      #native-translate-shortcuts button {min-height:44px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:white;color:var(--green);font:inherit;}
      #native-music-workspace .music-capture {padding:12px;}
      #native-music-options {margin-top:12px;}
      .native-music-hint {font-size:14px;line-height:1.4;margin:0 0 10px;}
      #native-music-explore {margin-top:16px;}
      #native-import-tools > .document-tools {margin:0;border:0;padding:8px 0;}
    `;
    document.head.append(style);
  }
  function installNativeDetails() {
    const anchor = document.querySelector("#music-listen");
    if (!anchor) return;
    panel = document.createElement("details");
    panel.style.cssText = "margin:12px 0;padding:12px;border:1px solid currentColor;border-radius:16px";
    panel.id = "native-speech-details";
    if (window.__hablaSystemAudioSupported) {
      const source = document.querySelector("#music-playback-source");
      const option = document.createElement("option");
      option.value = "system";
      option.textContent = "This iPhone's audio · experimental";
      source?.append(option);
    }
    const summary = document.createElement("summary");
    summary.textContent = "iPhone speech · native 0.1.9 (10)";
    const label = document.createElement("label");
    label.textContent = "Recognition mode ";
    modeSelect = document.createElement("select");
    modeSelect.setAttribute("aria-label", "iPhone speech recognition mode");
    for (const [value, text] of [["auto", "On-device speech (iOS 26+)"], ["dictation", "On-device dictation (alternative)"], ["legacy-on-device", "Legacy on-device speech"], ["apple-service", "Apple service (may use internet)"]]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = text;
      modeSelect.append(option);
    }
    modeSelect.value = "auto";
    label.append(modeSelect);
    detail = document.createElement("p");
    detail.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere";
    detail.setAttribute("role", "status");
    detail.textContent = detailText;
    panel.append(summary, label, detail);
    anchor.parentElement.after(panel);
    installTranslationWorkspace();
    installSongIdentification(anchor);
    installMusicWorkspace();
    // The build-80 hosted UI has a browser-only error formatter. Adapt that
    // formatter within this native wrapper; leave the website source untouched.
    const browserMessage = window.recognitionErrorMessage;
    if (typeof browserMessage === "function") window.recognitionErrorMessage = error =>
      latestError?.error === error && latestError.message
        ? latestError.message : browserMessage(error);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installNativeDetails, {once:true});
  else installNativeDetails();
  class NativeSpeechRecognition extends EventTarget {
    constructor() {
      super();
      this.lang = "es-EC";
      this.interimResults = false;
      this.continuous = false;
      this.maxAlternatives = 1;
      this._id = null;
    }
    start() {
      if (this._id !== null) throw new DOMException("Already listening", "InvalidStateError");
      const id = String(++nextID);
      this._id = id;
      this._started = false;
      this._finishing = false;
      sessions.set(id, this);
      latestError = null;
      if (modeSelect) modeSelect.disabled = true;
      setDetail("Starting native iPhone recognition…");
      this._systemAudio = Boolean(this.continuous && window.__hablaSystemAudioSupported
        && document.querySelector("#music-playback-source")?.value === "system");
      for (const other of sessions.values()) {
        if (other !== this) { other._finishing = true; finishSongRequest(other._id); }
      }
      if (songStartup && songStartup.id === null) {
        songStartup.id = id;
        if (!this._systemAudio) finishSongRequest(id);
      }
      updateSongButton();
      syncSystemAudioFlag();
      try {
        window.webkit.messageHandlers.hablaSpeech.postMessage({action:"start", id,
          lang:this.lang, mode:modeSelect?.value || "auto", interimResults:this.interimResults, continuous:this.continuous, ...(this._systemAudio ? {input:"system"} : {})});
      } catch (error) {
        sessions.delete(id);
        finishSongRequest(id);
        updateSongButton();
        syncSystemAudioFlag();
        this._id = null;
        if (modeSelect) modeSelect.disabled = false;
        throw error;
      }
    }
    stop() { this._command("stop"); }
    abort() {
      if (this._id === null) return;
      const id = this._id;
      try { this._command("abort"); }
      finally {
        // WKWebView may never deliver the native end event after an aborted
        // capture. Release the JS session now so the next tap can start fresh.
        sessions.delete(id);
        finishSongRequest(id);
        updateSongButton();
        syncSystemAudioFlag();
        this._id = null;
        if (modeSelect && !sessions.size) modeSelect.disabled = false;
      }
    }
    _command(action) {
      if (this._id !== null) {
        this._finishing = true;
        finishSongRequest(this._id);
        updateSongButton();
        window.webkit.messageHandlers.hablaSpeech.postMessage({action, id:this._id});
      }
    }
    _emit(type, properties = {}) {
      const event = new Event(type);
      Object.assign(event, properties);
      this.dispatchEvent(event);
      this["on" + type]?.(event);
    }
  }
  Object.defineProperty(window, "__hablaNativeSpeech", {value:message => {
    const instance = sessions.get(message.id);
    if (!instance) return;
    if (message.type === "song") { receiveSong(message); return; }
    if (message.type === "end") {
      sessions.delete(message.id);
      finishSongRequest(message.id);
      updateSongButton();
      syncSystemAudioFlag();
      instance._id = null;
      if (modeSelect && !sessions.size) modeSelect.disabled = false;
      instance._emit("end");
    } else if (message.type === "result") {
      if (!message.final && !instance.interimResults) return;
      const result = [{transcript:message.text, confidence:message.confidence ?? 0}];
      result.isFinal = Boolean(message.final);
      const passage = typeof message.confirmedText === "string"
        ? {confirmedText:message.confirmedText, tentativeText:message.tentativeText || ""} : {};
      instance._emit("result", {resultIndex:0, results:[result], ...passage});
    } else if (message.type === "error") {
      instance._finishing = true;
      finishSongRequest(message.id);
      updateSongButton();
      if (message.error !== "aborted") {
        latestError = message;
        setDetail([message.message || "Native speech stopped.", message.detail].filter(Boolean).join("\n"), true);
      }
      instance._emit("error", {error:message.error});
    } else if (message.type === "status") {
      setDetail(message.text);
      if (message.reveal && panel) panel.open = true;
    } else if (message.type === "start") {
      instance._started = true;
      updateSongButton();
      instance._emit("start");
      if (songStartup?.id === message.id && songSession() === instance) requestSong(instance);
    }
  }});
  window.SpeechRecognition = NativeSpeechRecognition;
  window.webkitSpeechRecognition = NativeSpeechRecognition;
})();
