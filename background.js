chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "SUMMARIZE_GMAIL") {
    const mails = msg.mails
    const summary = summarizeMails(mails)
    sendResponse(summary)
  }
  return true
})

function summarizeMails(mails) {
  if (!mails.length) {
    return {
      total: 0,
      uniqueSenders: [],
      topSubjects: [],
      recent: []
    }
  }
  const uniqueSenders = [...new Set(mails.map(m => m.sender))].slice(0, 5)
  const topSubjects = mails.slice(0, 5).map(m => m.subject)
  const recent = mails.slice(0, 10)
  return { total: mails.length, uniqueSenders, topSubjects, recent }
}
