// Always use default value [] (empty array) for both keywords and topics
function containsBlockedWord(text, list) {
  // Always use an array
  list = list || [];
  return list.some(word => text.toLowerCase().includes(word.toLowerCase()));
}

function filterPosts(keywords = [], topics = []) {
  const posts = document.querySelectorAll("article, div[role='presentation']");
  log(`Found ${posts.length} Instagram posts`);
  posts.forEach(post => {
    let textContent = "";
    const elements = post.querySelectorAll("span, div, img, a, h1, h2");
    elements.forEach(el => {
      if (el.innerText) textContent += " " + el.innerText;
      if (el.alt) textContent += " " + el.alt;
      if (el.getAttribute("aria-label")) textContent += " " + el.getAttribute("aria-label");
      if (el.getAttribute("title")) textContent += " " + el.getAttribute("title");
    });
    // Hide if blocked by keyword OR topic
    if (
      containsBlockedWord(textContent, keywords) ||
      containsBlockedWord(textContent, topics)
    ) {
      log(`Hiding post containing blocked keyword or topic. Preview: ${textContent.substring(0, 100)}...`);
      post.style.display = "none";
    }
  });
}

function log(message) {
  chrome.storage.sync.get("loggingEnabled", ({ loggingEnabled }) => {
    if (loggingEnabled) {
      console.log(message);
    }
  });
}

// On page load, get keywords and topics using default values if undefined
chrome.storage.sync.get(
  ["keywords", "topics", "filterEnabled"],
  ({ keywords = [], topics = [], filterEnabled }) => {
    if (filterEnabled && (keywords.length > 0 || topics.length > 0)) {
      log(`Keywords loaded: ${keywords}`);
      log(`Topics loaded: ${topics}`);
      filterPosts(keywords, topics);
    } else {
      log("Keyword/topic filter is disabled or no keywords/topics found");
    }
  }
);

// Watch for new posts being added
const observer = new MutationObserver(() => {
  chrome.storage.sync.get(
    ["keywords", "topics", "filterEnabled"],
    ({ keywords = [], topics = [], filterEnabled }) => {
      if (filterEnabled && (keywords.length > 0 || topics.length > 0)) {
        filterPosts(keywords, topics);
      }
    }
  );
});
observer.observe(document.body, { childList: true, subtree: true });

// Listen for storage changes
chrome.storage.onChanged.addListener((changes) => {
  if (
    changes.keywords ||
    changes.topics ||
    changes.filterEnabled
  ) {
    chrome.storage.sync.get(
      ["keywords", "topics", "filterEnabled"],
      ({ keywords = [], topics = [], filterEnabled }) => {
        if (filterEnabled && (keywords.length > 0 || topics.length > 0)) {
          log("Keywords or topics updated, re-filtering posts");
          location.reload();
        }
      }
    );
  }
});
