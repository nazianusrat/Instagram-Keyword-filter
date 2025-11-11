document.addEventListener("DOMContentLoaded", () => {
  
  const topicInput = document.getElementById("topicInput");
  const topicsTable = document.getElementById("topicsTable").querySelector("tbody");
  
  const keywordInput = document.getElementById("keywordInput");
  const keywordsTable = document
    .getElementById("keywordsTable")
    .querySelector("tbody");
  const filterToggle = document.getElementById("filterToggle");
  const logToggle = document.getElementById("logToggle");
  const saveButton = document.getElementById("save");


  // Function to show Keywords table:
  function updateKeywordsTable(keywords) {
    keywordsTable.innerHTML = "";
    keywords.forEach((keyword, index) => {
      const row = keywordsTable.insertRow();
      const cellKeyword = row.insertCell(0);
      const cellAction = row.insertCell(1);

      cellKeyword.textContent = keyword;

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.className = "delete";
      deleteButton.addEventListener("click", () => {
        keywords.splice(index, 1);
        chrome.storage.sync.set({ keywords });
        updateKeywordsTable(keywords);
      });

      cellAction.appendChild(deleteButton);
    });
  }


// Function to show topics table:
function updateTopicsTable(topics) {
  topicsTable.innerHTML = "";
  topics.forEach((topic, index) => {
    const row = topicsTable.insertRow();
    const cellTopic = row.insertCell(0);
    const cellAction = row.insertCell(1);

    cellTopic.textContent = topic;
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete";
    deleteButton.addEventListener("click", () => {
      topics.splice(index, 1);
      chrome.storage.sync.set({ topics });
      updateTopicsTable(topics);
    });

    cellAction.appendChild(deleteButton);
  });
}

  
  // Load saved settings
  chrome.storage.sync.get(
    ["keywords", "filterEnabled", "loggingEnabled"],
    (data) => {
      const keywords = data.keywords || [];
      updateKeywordsTable(keywords);

      if (data.filterEnabled !== undefined) {
        filterToggle.checked = data.filterEnabled;
      }

      if (data.loggingEnabled !== undefined) {
        logToggle.checked = data.loggingEnabled;
      }
    }
  );


  // Load topics from storage:
chrome.storage.sync.get(["topics"], (data) => {
  const topics = data.topics || [];
  updateTopicsTable(topics);
});

  // Add keyword on Enter key
  keywordInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter" && keywordInput.value.trim() !== "") {
      chrome.storage.sync.get("keywords", (data) => {
        const keywords = data.keywords || [];
        if (!keywords.includes(keywordInput.value.trim())) {
          keywords.push(keywordInput.value.trim());
          chrome.storage.sync.set({ keywords });
          updateKeywordsTable(keywords);
        }
        keywordInput.value = "";
      });
    }
  });


  // Add topic on Enter:
topicInput.addEventListener("keypress", (event) => {
  if (event.key === "Enter" && topicInput.value.trim() !== "") {
    chrome.storage.sync.get("topics", (data) => {
      const topics = data.topics || [];
      if (!topics.includes(topicInput.value.trim())) {
        topics.push(topicInput.value.trim());
        chrome.storage.sync.set({ topics });
        updateTopicsTable(topics);
      }
      topicInput.value = "";
    });
  }
});

  // Save settings and reload Instagram tab
  saveButton.addEventListener("click", () => {
    const filterEnabled = filterToggle.checked;
    const loggingEnabled = logToggle.checked;

    chrome.storage.sync.set(
      { filterEnabled, loggingEnabled },
      () => {
        console.log(
          `Settings saved: filterEnabled = ${filterEnabled}, loggingEnabled = ${loggingEnabled}`
        );
        
        // Reload Instagram tabs to apply changes
        chrome.tabs.query({ url: "*://www.instagram.com/*" }, (tabs) => {
          tabs.forEach(tab => {
            chrome.tabs.reload(tab.id);
          });
        });
      }
    );
  });
});
