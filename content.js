function extractMails() {
  const rows = document.querySelectorAll("tr.zA")
  const mails = []

  rows.forEach(r => {
    const sender = r.querySelector(".yX.xY .yW span")?.innerText || ""
    const subject = r.querySelector(".bog")?.innerText || ""
    const snippet = r.querySelector(".y2")?.innerText || ""
    const time = r.querySelector(".xW.xY span")?.getAttribute("title") || ""
    const unread = r.classList.contains("zE")
    const threadId = r.getAttribute("data-legacy-thread-id") || null // ✅ สำคัญตรงนี้
    mails.push({ sender, subject, snippet, time, unread, threadId })
  })

  return mails
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_GMAIL_LIST") sendResponse({ mails: extractMails() })
})
