document.getElementById("send-btn").addEventListener("click", sendMessage);
document.getElementById("user-input").addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});

function appendMessage(text, sender) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);

  // Allow Markdown-like formatting
  msg.innerHTML = text
    .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")   // bold
    .replace(/\*(.*?)\*/g, "<i>$1</i>")       // italic
    .replace(/`(.*?)`/g, "<code>$1</code>")   // inline code
    .replace(/\n/g, "<br>");                  // line breaks

  document.getElementById("messages").appendChild(msg);
  msg.scrollIntoView({ behavior: "smooth", block: "end" });
}

async function sendMessage() {
  const input = document.getElementById("user-input");
  const message = input.value.trim();
  if (!message) return;

  appendMessage(message, "user");
  input.value = "";

  const typingIndicator = document.createElement("div");
  typingIndicator.classList.add("message", "bot");
  typingIndicator.textContent = "Reson-bot is thinking...";
  document.getElementById("messages").appendChild(typingIndicator);
  typingIndicator.scrollIntoView({ behavior: "smooth", block: "end" });

  try {
    const res = await fetch("http://localhost:3000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });

    const data = await res.json();
    typingIndicator.remove();
    appendMessage(data.reply || "No response", "bot");
    chrome.runtime.sendMessage(
      { action: "processBotReply", reply: data.reply },
      response => {
        console.log(response.status);
      }
    );
  } catch (err) {
    typingIndicator.remove();
    appendMessage("Error connecting to reson.io server.", "bot");
  }
}