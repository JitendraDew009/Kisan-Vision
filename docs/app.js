"use strict";

const THEME_STORAGE_KEY = "kisan-vision-theme";
const LANGUAGE_STORAGE_KEY = "kisan-vision-language";
const MAX_FILE_SIZE = 15 * 1024 * 1024;
const ANALYSIS_TIMEOUT_MS = 120_000;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png"]);

const messages = {
  en: {
    siteDescription: "Clear crop health guidance from a photo of your plant.",
    tagline: "A clearer look at crop health",
    introEyebrow: "YOUR FIELD, IN FOCUS",
    pageTitle: "How is your crop doing?",
    introCopy: "Choose clear photos of your plant leaves. We’ll look for signs of disease and suggest what you can do next.",
    uploadLabel: "Upload crop photos",
    choosePhotos: "Choose photos from your phone",
    chooseHint: "Select one or more JPG or PNG images",
    cameraButton: "Take a photo with camera",
    noPhotos: "No photos chosen yet",
    selectedPhotoOne: "1 photo selected · {size}",
    selectedPhotosMany: "{count} photos selected · {size}",
    analyzeButton: "Check my photos",
    pdfButton: "Save report as PDF",
    checkingOne: "Checking your photo…",
    checkingMany: "Checking {count} photos…",
    doneOne: "Done. Your photo has been checked.",
    doneMany: "Done. {count} photos have been checked.",
    checkedDate: "Checked {date}",
    chooseFirst: "Choose at least one photo first.",
    badType: "{name} is not a JPG or PNG photo. Please choose supported photos.",
    tooLarge: "{name} is over 15 MB. Choose a smaller photo.",
    apiUnavailable: "Photo checking is not available yet. Please try again later.",
    connectionError: "Could not reach the analysis server. Please try again later.",
    analysisTimedOut: "The analysis is taking too long. Check your internet connection and try again.",
    unexpectedResponse: "The server replied, but its result format was not recognized. Restart or redeploy the analysis server with the latest project code.",
    missingPhotoResult: "The server did not return a result for this photo.",
    resultCountMismatchOne: "The server returned 1 result for {expected} photos. Results are shown where available.",
    resultCountMismatchMany: "The server returned {received} results for {expected} photos. Results are shown where available.",
    responseError: "The server did not return an analysis for this photo.",
    resultUnavailable: "Analysis unavailable",
    serverError: "The analysis server returned an error ({status}): {message}",
    resultsEyebrow: "YOUR FIELD NOTES",
    resultsTitle: "Photo results",
    crop: "Crop: {value}",
    notIdentified: "Not identified",
    concern: "Concern: {value}",
    notReported: "Not reported",
    noticed: "What we noticed",
    goodNews: "Good news",
    overallAssessment: "Overall assessment",
    growthStage: "Growth stage: {value}",
    observations: "Visible signs",
    noDisease: "No disease signs were reported in this photo.",
    possibleIssue: "Possible crop issue",
    noDetails: "No further details were provided.",
    confidence: "Confidence: {value}",
    whatToDo: "What you can do",
    noTreatment: "No treatment steps were suggested.",
    suggestedStep: "Suggested step",
    timingUnspecified: "Timing not specified",
    askExpert: "Ask a local agricultural expert for guidance.",
    analysisError: "Analysis error: {message}",
    disclaimer: "This photo-based check is a helpful guide, not a confirmed laboratory diagnosis. If the crop is badly affected, ask a local agricultural expert before treatment.",
    footerMessage: "Made for clearer decisions in the field.",
    footerCredit: "Created & Developed by Jitendra Dewangan",
    themeDay: "Switch to day mode",
    themeNight: "Switch to night mode",
    changeLanguage: "Change language",
    changeLanguageNotice: "Language changed. Check the photos again to get the analysis in {language}.",
    english: "English",
    hindi: "Hindi",
    languageSelection: "Choose your language",
  },
  hi: {
    siteDescription: "पौधों की तस्वीर से फसल की सेहत और देखभाल की आसान सलाह।",
    tagline: "फसल की सेहत की साफ़ तस्वीर",
    introEyebrow: "आपका खेत, आपकी नज़र",
    pageTitle: "आपकी फसल कैसी है?",
    introCopy: "पत्तियों की साफ़ तस्वीरें चुनें। हम बीमारी के लक्षण देखकर आगे के लिए सुझाव देंगे।",
    uploadLabel: "फसल की तस्वीरें अपलोड करें",
    choosePhotos: "फोन से तस्वीरें चुनें",
    chooseHint: "एक या अधिक JPG या PNG तस्वीरें चुनें",
    cameraButton: "कैमरे से तस्वीर लें",
    noPhotos: "अभी कोई तस्वीर नहीं चुनी गई",
    selectedPhotoOne: "1 तस्वीर चुनी गई · {size}",
    selectedPhotosMany: "{count} तस्वीरें चुनी गईं · {size}",
    analyzeButton: "मेरी तस्वीरें जाँचें",
    pdfButton: "रिपोर्ट PDF में सेव करें",
    checkingOne: "तस्वीर की जाँच हो रही है…",
    checkingMany: "{count} तस्वीरों की जाँच हो रही है…",
    doneOne: "हो गया। आपकी तस्वीर की जाँच पूरी हुई।",
    doneMany: "हो गया। {count} तस्वीरों की जाँच पूरी हुई।",
    checkedDate: "जाँच की तारीख: {date}",
    chooseFirst: "पहले कम से कम एक तस्वीर चुनें।",
    badType: "{name} JPG या PNG तस्वीर नहीं है। कृपया सही तस्वीर चुनें।",
    tooLarge: "{name} का आकार 15 MB से अधिक है। छोटी तस्वीर चुनें।",
    apiUnavailable: "तस्वीर की जाँच अभी उपलब्ध नहीं है। कृपया बाद में कोशिश करें।",
    connectionError: "जाँच सर्वर से संपर्क नहीं हो पाया। कृपया बाद में कोशिश करें।",
    analysisTimedOut: "जाँच में बहुत समय लग रहा है। इंटरनेट कनेक्शन जाँचें और फिर कोशिश करें।",
    unexpectedResponse: "सर्वर का जवाब समझ में नहीं आया। विश्लेषण सर्वर को नए प्रोजेक्ट कोड से फिर शुरू या अपडेट करें।",
    missingPhotoResult: "सर्वर ने इस तस्वीर का नतीजा नहीं भेजा।",
    resultCountMismatchOne: "{expected} तस्वीरों के लिए सर्वर से 1 नतीजा मिला। उपलब्ध नतीजा दिखाया गया है।",
    resultCountMismatchMany: "{expected} तस्वीरों के लिए सर्वर से {received} नतीजे मिले। उपलब्ध नतीजे दिखाए गए हैं।",
    responseError: "सर्वर इस तस्वीर की जाँच नहीं दे पाया।",
    resultUnavailable: "जाँच उपलब्ध नहीं है",
    serverError: "जाँच सर्वर में त्रुटि हुई ({status}): {message}",
    resultsEyebrow: "आपके खेत की जानकारी",
    resultsTitle: "तस्वीर के नतीजे",
    crop: "फसल: {value}",
    notIdentified: "पहचान नहीं हो पाई",
    concern: "समस्या का स्तर: {value}",
    notReported: "जानकारी नहीं मिली",
    noticed: "तस्वीर में क्या दिखा",
    goodNews: "अच्छी खबर",
    overallAssessment: "फसल की कुल स्थिति",
    growthStage: "फसल की अवस्था: {value}",
    observations: "तस्वीर में दिखने वाले संकेत",
    noDisease: "इस तस्वीर में बीमारी के लक्षण नहीं मिले।",
    possibleIssue: "फसल की संभावित समस्या",
    noDetails: "अधिक जानकारी उपलब्ध नहीं है।",
    confidence: "जाँच का भरोसा: {value}",
    whatToDo: "अब आप क्या करें",
    noTreatment: "फिलहाल कोई उपचार नहीं सुझाया गया।",
    suggestedStep: "सुझाया गया कदम",
    timingUnspecified: "समय नहीं बताया गया",
    askExpert: "सलाह के लिए स्थानीय कृषि विशेषज्ञ से बात करें।",
    analysisError: "जाँच में त्रुटि: {message}",
    disclaimer: "यह तस्वीर के आधार पर दी गई शुरुआती सलाह है, पक्की प्रयोगशाला जाँच नहीं। फसल को ज़्यादा नुकसान हो तो उपचार से पहले स्थानीय कृषि विशेषज्ञ से सलाह लें।",
    footerMessage: "खेत में बेहतर फैसलों के लिए।",
    footerCredit: "निर्माता एवं डेवलपर: जितेंद्र देवांगन",
    themeDay: "दिन मोड पर जाएँ",
    themeNight: "रात मोड पर जाएँ",
    changeLanguage: "भाषा बदलें",
    changeLanguageNotice: "भाषा बदल गई है। नतीजे {language} में देखने के लिए तस्वीरों की फिर से जाँच करें।",
    english: "अंग्रेज़ी",
    hindi: "हिन्दी",
    languageSelection: "अपनी भाषा चुनें",
  },
};

const languageDialog = document.querySelector("#language-dialog");
const languageToggle = document.querySelector("#language-toggle");
const themeToggle = document.querySelector("#theme-toggle");
const fileInput = document.querySelector("#image-files");
const cameraInput = document.querySelector("#camera-file");
const cameraButton = document.querySelector("#camera-button");
const dropArea = document.querySelector("#drop-area");
const selectionSummary = document.querySelector("#selection-summary");
const analyzeButton = document.querySelector("#analyze-button");
const pdfButton = document.querySelector("#pdf-button");
const statusMessage = document.querySelector("#status-message");
const resultsSection = document.querySelector("#results-section");
const resultsList = document.querySelector("#results-list");
const resultsDate = document.querySelector("#results-date");

let selectedFiles = [];
let previewUrls = [];
let currentLanguage = "en";
let lastResultsLanguage = null;
let lastCheckedAt = null;
let lastStatus = null;

function text(key, values = {}) {
  const template = messages[currentLanguage][key] || messages.en[key] || key;
  return template.replace(/\{(\w+)\}/g, (match, name) => String(values[name] ?? match));
}

function setLanguage(language) {
  currentLanguage = language === "hi" ? "hi" : "en";
  document.documentElement.lang = currentLanguage;
  document.querySelector('meta[name="description"]').content = text("siteDescription");

  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = text(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll("[data-i18n-aria]")) {
    element.setAttribute("aria-label", text(element.dataset.i18nAria));
  }
  document.querySelector("#language-title").textContent = text("languageSelection");
  languageToggle.textContent = currentLanguage === "en" ? "हिन्दी" : "English";
  languageToggle.setAttribute("aria-label", text("changeLanguage"));
  languageDialog.querySelector(".welcome-copy").textContent = currentLanguage === "en"
    ? "अपनी भाषा चुनें"
    : "Choose your language";
  updateThemeToggle();
  updateSelectionSummary();
  if (lastCheckedAt) {
    resultsDate.textContent = text("checkedDate", { date: formatDate(lastCheckedAt) });
  }
  if (lastStatus) {
    setStatus(lastStatus.key, lastStatus.values, lastStatus.isError);
  }

  if (lastResultsLanguage && lastResultsLanguage !== currentLanguage) {
    setStatus("changeLanguageNotice", {
      language: text(currentLanguage === "en" ? "english" : "hindi"),
    });
  }
}

languageToggle.addEventListener("click", () => {
  const nextLanguage = currentLanguage === "en" ? "hi" : "en";
  setLanguage(nextLanguage);
  localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage);
});

for (const button of document.querySelectorAll("[data-language]")) {
  button.addEventListener("click", () => {
    const language = button.dataset.language;
    setLanguage(language);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    languageDialog.close();
  });
}

function setTheme(theme) {
  const isNight = theme === "night";
  document.documentElement.dataset.theme = isNight ? "night" : "day";
  document.querySelector('meta[name="theme-color"]').content = isNight ? "#17231d" : "#f6f7f1";
  updateThemeToggle();
}

function updateThemeToggle() {
  const isNight = document.documentElement.dataset.theme === "night";
  const label = text(isNight ? "themeDay" : "themeNight");
  themeToggle.setAttribute("aria-label", label);
  themeToggle.setAttribute("title", label);
  themeToggle.setAttribute("aria-pressed", String(isNight));
}

setLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY) || "en");
setTheme(localStorage.getItem(THEME_STORAGE_KEY) || "day");
if (!localStorage.getItem(LANGUAGE_STORAGE_KEY)) {
  languageDialog.showModal();
}
themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "night" ? "day" : "night";
  setTheme(nextTheme);
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
});

fileInput.addEventListener("change", () => {
  const files = Array.from(fileInput.files || []);
  fileInput.value = "";
  if (files.length) {
    setSelectedFiles(files);
  }
});
cameraInput.addEventListener("change", () => {
  const files = Array.from(cameraInput.files || []);
  cameraInput.value = "";
  if (files.length) {
    setSelectedFiles([...selectedFiles, ...files]);
  }
});
cameraButton.addEventListener("click", () => cameraInput.click());

for (const eventName of ["dragenter", "dragover"]) {
  dropArea.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropArea.classList.add("is-dragging");
  });
}

for (const eventName of ["dragleave", "drop"]) {
  dropArea.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropArea.classList.remove("is-dragging");
  });
}

dropArea.addEventListener("drop", (event) => {
  setSelectedFiles(Array.from(event.dataTransfer?.files || []));
});

analyzeButton.addEventListener("click", analyzeFiles);
pdfButton.addEventListener("click", () => window.print());

function setStatus(key, values = {}, isError = false) {
  if (!key) {
    lastStatus = null;
    statusMessage.textContent = "";
    statusMessage.classList.remove("is-error");
    return;
  }
  lastStatus = { key, values, isError };
  statusMessage.textContent = text(key, values);
  statusMessage.classList.toggle("is-error", isError);
}

function setSelectedFiles(files) {
  releasePreviewUrls();
  resultsList.replaceChildren();
  resultsSection.hidden = true;
  pdfButton.disabled = true;
  lastResultsLanguage = null;
  setStatus("");

  const invalidType = files.find((file) => !isSupportedImage(file));
  if (invalidType) {
    selectedFiles = [];
    fileInput.value = "";
    updateSelectionSummary();
    setStatus("badType", { name: invalidType.name }, true);
    return;
  }

  const tooLarge = files.find((file) => file.size > MAX_FILE_SIZE);
  if (tooLarge) {
    selectedFiles = [];
    fileInput.value = "";
    updateSelectionSummary();
    setStatus("tooLarge", { name: tooLarge.name }, true);
    return;
  }

  selectedFiles = files;
  updateSelectionSummary();
  analyzeButton.disabled = selectedFiles.length === 0;
}

function isSupportedImage(file) {
  if (ALLOWED_TYPES.has(file.type)) {
    return true;
  }
  return !file.type && /\.(jpe?g|png)$/i.test(file.name);
}

function updateSelectionSummary() {
  if (selectedFiles.length === 0) {
    selectionSummary.textContent = text("noPhotos");
  } else {
    const totalSize = selectedFiles.reduce((sum, file) => sum + file.size, 0);
    const sizeLabel = totalSize < 1024 * 1024
      ? `${Math.max(1, Math.round(totalSize / 1024))} KB`
      : `${(totalSize / (1024 * 1024)).toFixed(1)} MB`;
    const count = new Intl.NumberFormat(currentLanguage === "hi" ? "hi-IN" : "en-US").format(selectedFiles.length);
    selectionSummary.textContent = text(selectedFiles.length === 1 ? "selectedPhotoOne" : "selectedPhotosMany", {
      count,
      size: sizeLabel,
    });
  }
  analyzeButton.disabled = selectedFiles.length === 0;
}

function releasePreviewUrls() {
  for (const url of previewUrls) {
    URL.revokeObjectURL(url);
  }
  previewUrls = [];
}

function formatDate(date) {
  return new Intl.DateTimeFormat(currentLanguage === "hi" ? "hi-IN" : "en-US", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

function createResultCard(file) {
  const card = document.createElement("article");
  card.className = "result-card";

  const photoRow = document.createElement("div");
  photoRow.className = "photo-row";

  const image = document.createElement("img");
  image.className = "photo-preview";
  image.alt = `${text("choosePhotos")}: ${file.name}`;
  const previewUrl = URL.createObjectURL(file);
  previewUrls.push(previewUrl);
  image.src = previewUrl;

  const details = document.createElement("div");
  details.className = "photo-details";
  const filename = document.createElement("p");
  filename.className = "photo-name";
  filename.textContent = file.name;
  const crop = document.createElement("p");
  crop.className = "crop-name";
  crop.textContent = text("checkingOne");
  details.append(filename, crop);
  photoRow.append(image, details);

  const content = document.createElement("div");
  content.className = "analysis-content";
  const loading = document.createElement("p");
  loading.className = "empty-note";
  loading.textContent = text("checkingOne");
  content.append(loading);
  card.append(photoRow, content);
  resultsList.append(card);

  return { card, details, crop, content };
}

async function analyzeFiles() {
  if (selectedFiles.length === 0) {
    setStatus("chooseFirst", {}, true);
    return;
  }

  const apiBase = String(window.KISAN_VISION_API_URL || "").trim().replace(/\/+$/, "");
  if (!apiBase) {
    setStatus("apiUnavailable", {}, true);
    return;
  }

  resultsList.replaceChildren();
  resultsSection.hidden = false;
  lastCheckedAt = new Date();
  resultsDate.textContent = text("checkedDate", { date: formatDate(lastCheckedAt) });
  const cards = selectedFiles.map(createResultCard);
  analyzeButton.disabled = true;
  pdfButton.disabled = true;
  setStatus(
    selectedFiles.length === 1 ? "checkingOne" : "checkingMany",
    { count: new Intl.NumberFormat(currentLanguage === "hi" ? "hi-IN" : "en-US").format(selectedFiles.length) },
  );

  const formData = new FormData();
  formData.append("language", currentLanguage === "hi" ? "Hindi" : "English");
  for (const file of selectedFiles) {
    formData.append("files", file, file.name);
  }

  const requestController = new AbortController();
  const timeoutId = window.setTimeout(() => requestController.abort(), ANALYSIS_TIMEOUT_MS);
  try {
    const response = await fetch(`${apiBase}/analyse/batch`, {
      method: "POST",
      body: formData,
      signal: requestController.signal,
    });
    const responseText = await response.text();
    let payload = responseText;
    try {
      payload = responseText ? JSON.parse(responseText) : null;
    } catch {
      payload = responseText;
    }
    if (!response.ok) {
      throw new Error(readApiError(payload, response.status));
    }
    const responseItems = normalizeAnalysisResponse(payload, cards.length);
    if (!responseItems) {
      throw new Error(text("unexpectedResponse"));
    }

    const availableCount = Math.min(responseItems.length, cards.length);
    let successfulCount = 0;
    for (let index = 0; index < availableCount; index += 1) {
      if (renderAnalysis(cards[index], responseItems[index])) {
        successfulCount += 1;
      }
    }
    for (let index = availableCount; index < cards.length; index += 1) {
      showCardError(cards[index], text("missingPhotoResult"));
    }

    if (responseItems.length !== cards.length || successfulCount !== cards.length) {
      if (successfulCount > 0) {
        lastResultsLanguage = currentLanguage;
      }
      const receivedCount = responseItems.length === cards.length ? successfulCount : responseItems.length;
      const countOptions = { maximumFractionDigits: 0 };
      setStatus(
        receivedCount === 1 ? "resultCountMismatchOne" : "resultCountMismatchMany",
        {
          received: new Intl.NumberFormat(currentLanguage === "hi" ? "hi-IN" : "en-US", countOptions).format(receivedCount),
          expected: new Intl.NumberFormat(currentLanguage === "hi" ? "hi-IN" : "en-US", countOptions).format(cards.length),
        },
        true,
      );
    } else {
      lastResultsLanguage = currentLanguage;
      setStatus(
        successfulCount === 1 ? "doneOne" : "doneMany",
        { count: new Intl.NumberFormat(currentLanguage === "hi" ? "hi-IN" : "en-US").format(successfulCount) },
        successfulCount === 0,
      );
    }
    pdfButton.disabled = successfulCount === 0;
  } catch (error) {
    const requestTimedOut = error instanceof DOMException && error.name === "AbortError";
    const message = requestTimedOut
      ? text("analysisTimedOut")
      : error instanceof TypeError
        ? text("connectionError")
        : error.message;
    for (const card of cards) {
      showCardError(card, message);
    }
    if (requestTimedOut) {
      setStatus("analysisTimedOut", {}, true);
    } else if (error instanceof TypeError) {
      setStatus("connectionError", {}, true);
    } else {
      setStatus("analysisError", { message: error.message }, true);
    }
  } finally {
    window.clearTimeout(timeoutId);
    analyzeButton.disabled = selectedFiles.length === 0;
  }
}

function readApiError(payload, status) {
  let message = "";
  if (typeof payload === "string") {
    message = payload;
  } else if (typeof payload?.detail === "string") {
    message = payload.detail;
  } else if (Array.isArray(payload?.detail)) {
    message = payload.detail.map((issue) => issue.msg).filter(Boolean).join(" ");
  }
  return text("serverError", {
    status,
    message: message || text("unexpectedResponse"),
  });
}

function normalizeAnalysisResponse(payload, expectedCount) {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload?.results)) {
    return payload.results;
  }
  if (expectedCount === 1 && payload && typeof payload === "object" && payload.analysis_result) {
    return [payload];
  }
  return null;
}

function renderAnalysis(card, item) {
  const result = item?.analysis_result;
  if (!result || typeof result !== "object") {
    showCardError(card, text("responseError"));
    return false;
  }

  card.crop.textContent = text("crop", { value: result.crop_detected || text("notIdentified") });
  const severity = document.createElement("span");
  severity.className = `severity ${severityClass(result.severity_of_disease)}`;
  severity.textContent = text("concern", { value: result.severity_of_disease || text("notReported") });
  card.details.append(severity);

  const content = card.content;
  content.replaceChildren();
  const diseases = Array.isArray(result.diseases) ? result.diseases : [];
  const treatments = Array.isArray(result.treatments) ? result.treatments : [];
  const observations = Array.isArray(result.observations)
    ? result.observations.filter((observation) => typeof observation === "string" && observation.trim())
    : [];
  const recommendations = Array.isArray(result.recommendations)
    ? result.recommendations.filter((recommendation) => typeof recommendation === "string" && recommendation.trim())
    : [];
  const overallAssessment = typeof result.overall_assessment === "string"
    ? result.overall_assessment.trim()
    : "";

  if (overallAssessment) {
    addHeading(content, text("overallAssessment"));
    const note = document.createElement("p");
    note.className = "empty-note";
    note.textContent = overallAssessment;
    content.append(note);
  }
  if (typeof result.growth_stage === "string" && result.growth_stage.trim()) {
    const stage = document.createElement("p");
    stage.className = "finding-meta";
    stage.textContent = text("growthStage", { value: result.growth_stage.trim() });
    content.append(stage);
  }
  if (observations.length) {
    addHeading(content, text("observations"));
    const list = document.createElement("ul");
    list.className = "treatment-list";
    for (const observation of observations) {
      const itemElement = document.createElement("li");
      itemElement.className = "treatment";
      itemElement.textContent = observation;
      list.append(itemElement);
    }
    content.append(list);
  }

  if (diseases.length) {
    addHeading(content, text("noticed"));
    for (const disease of diseases) {
      const finding = document.createElement("div");
      finding.className = "finding";
      const title = document.createElement("p");
      title.className = "finding-title";
      title.textContent = disease.name || text("possibleIssue");
      const description = document.createElement("p");
      description.textContent = disease.description || text("noDetails");
      finding.append(title, description);
      if (disease.confidence !== undefined && disease.confidence !== null && disease.confidence !== "") {
        const confidence = document.createElement("p");
        confidence.className = "finding-meta";
        const value = typeof disease.confidence === "number" ? `${disease.confidence}%` : disease.confidence;
        confidence.textContent = text("confidence", { value });
        finding.append(confidence);
      }
      content.append(finding);
    }
  } else if (!overallAssessment && observations.length === 0) {
    addHeading(content, text("goodNews"));
    const note = document.createElement("p");
    note.className = "empty-note";
    note.textContent = text("noDisease");
    content.append(note);
  }

  addHeading(content, text("whatToDo"));
  if (treatments.length === 0 && recommendations.length === 0) {
    const note = document.createElement("p");
    note.className = "empty-note";
    note.textContent = text("noTreatment");
    content.append(note);
    return true;
  }

  const list = document.createElement("ul");
  list.className = "treatment-list";
  for (const recommendation of recommendations) {
    const itemElement = document.createElement("li");
    itemElement.className = "treatment";
    itemElement.textContent = recommendation;
    list.append(itemElement);
  }
  for (const treatment of treatments) {
    const itemElement = document.createElement("li");
    itemElement.className = "treatment";
    const heading = document.createElement("div");
    heading.className = "treatment-heading";
    const name = document.createElement("strong");
    name.textContent = treatment.name || text("suggestedStep");
    const urgency = document.createElement("span");
    urgency.textContent = treatment.urgency || text("timingUnspecified");
    heading.append(name, urgency);
    const instruction = document.createElement("p");
    instruction.textContent = treatment.instruction || text("askExpert");
    itemElement.append(heading, instruction);
    list.append(itemElement);
  }
  content.append(list);
  return true;
}

function addHeading(parent, text) {
  const heading = document.createElement("h3");
  heading.textContent = text;
  parent.append(heading);
}

function severityClass(value) {
  const severity = String(value || "").toLowerCase();
  if (severity.includes("severe") || severity.includes("गंभीर")) {
    return "severity-severe";
  }
  if (severity.includes("moderate") || severity.includes("मध्यम")) {
    return "severity-moderate";
  }
  return "";
}

function showCardError(card, message) {
  card.crop.textContent = text("resultUnavailable");
  card.content.replaceChildren();
  const error = document.createElement("p");
  error.className = "card-error";
  error.textContent = message;
  card.content.append(error);
}
