// Listen for messages from popup.js
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "processBotReply") {
    const { reply, action, time, text } = msg;

    // If backend gave structured action
    if (action === "createReminder" && time && text) {
      createReminder(time, text);
      sendResponse({ status: "Reminder created" });
      return true;
    }

    if (action === "createMeet") {
      createMeet();
      sendResponse({ status: "Meet link opened" });
      return true;
    }

    // Otherwise, fallback: try detecting keywords in plain reply
    if (reply) {
      if (/reminder/i.test(reply)) {
        // simple demo: 1 min from now
        const reminderTime = new Date(Date.now() + 60 * 1000);
        createReminder(reminderTime.toISOString(), reply);
        sendResponse({ status: "Reminder (fallback) created" });
        return true;
      }

      if (/meet/i.test(reply)) {
        createMeet();
        sendResponse({ status: "Meet link (fallback) opened" });
        return true;
      }
    }

    sendResponse({ status: "No agentic action detected" });
  }
  return true; // keep async channel open
});

// Create Reminder
function createReminder(time, text) {
  const when = new Date(time).getTime();

  chrome.storage.local.set({ [time]: text }, () => {
    chrome.alarms.create(time, { when });
    console.log("Reminder set:", text, "at", time);
  });
}

// When alarm fires → show notification
chrome.alarms.onAlarm.addListener(alarm => {
  chrome.storage.local.get(alarm.name, data => {
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icon.png",
      title: "⏰ Reminder",
      message: data[alarm.name] || "Time's up!"
    });
  });
});

// Create Google Meet
function createMeet() {
  chrome.tabs.create({ url: "https://meet.google.com/new" });
  console.log("Opened Google Meet link");
}