chrome.runtime.onInstalled.addListener(() => {    // This runs one time only — when the user installs your extension (or when it’s updated).
  const defaultKeywords = [      // It creates a list (array) called defaultKeywords that has your default blocked words. These are the keywords that will be used when the extension is first installed, before the user adds their own.
    "violation",
    "Racism",
    "killing",
  ];
  chrome.storage.sync.set(
    {
      keywords: defaultKeywords,
      filterEnabled: true,
      loggingEnabled: true,
    },
    () => {
      console.log(
        `Default settings set: keywords = ${defaultKeywords}, filterEnabled = true, loggingEnabled = true`
      );
    }
  );
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "saveKeywords") {
    chrome.storage.sync.set(
      {
        keywords: request.keywords,
        filterEnabled: request.filterEnabled,
        loggingEnabled: request.loggingEnabled,
      },
      () => {
        console.log(
          `Settings saved: keywords = ${request.keywords}, filterEnabled = ${request.filterEnabled}, loggingEnabled = ${request.loggingEnabled}`
        );
        sendResponse({ status: "success" });
      }
    );
    return true;
  }
});
