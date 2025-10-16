const countEl = document.getElementById("count")
const uniqueEl = document.getElementById("unique")
const subjectsEl = document.getElementById("subjects")
const recentEl = document.getElementById("recent")

const dateFilterEl = document.getElementById("dateFilter")
const readFilterEl = document.getElementById("readFilter")
const senderFilterEl = document.getElementById("senderFilter")
const refreshBtn = document.getElementById("refreshBtn")

let allMails = []

async function loadMails() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (!tab || !tab.url.includes("mail.google.com")) {
    countEl.textContent = "–"
    uniqueEl.textContent = "–"
    recentEl.innerHTML = `<p style="color:#94a3b8;">เปิด Gmail ก่อน</p>`
    return
  }

  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const rows = document.querySelectorAll("tr.zA")
      const mails = []
      rows.forEach(r => {
        const sender = r.querySelector(".yX.xY .yW span")?.innerText || ""
        const subject = r.querySelector(".bog")?.innerText || ""
        const snippet = r.querySelector(".y2")?.innerText || ""
        const time = r.querySelector(".xW.xY span")?.getAttribute("title") || ""
        const unread = r.classList.contains("zE") // Gmail class zE = unread
        mails.push({ sender, subject, snippet, time, unread })
      })
      return mails
    }
  })

  allMails = result || []
  renderFiltered()
}

// 🧩 ฟังก์ชันกรอง
function renderFiltered() {
  let filtered = [...allMails]

  // 🗓️ Filter by date
  const today = new Date()
  const thisWeek = new Date(today)
  thisWeek.setDate(today.getDate() - 7)

  if (dateFilterEl.value === "today") {
    filtered = filtered.filter(m => m.time && new Date(m.time).toDateString() === today.toDateString())
  } else if (dateFilterEl.value === "week") {
    filtered = filtered.filter(m => m.time && new Date(m.time) >= thisWeek)
  }

  // ✉️ Filter unread
  if (readFilterEl.value === "unread") {
    filtered = filtered.filter(m => m.unread)
  }

  // 👤 Filter by sender name
  const keyword = senderFilterEl.value.trim().toLowerCase()
  if (keyword) {
    filtered = filtered.filter(m => m.sender.toLowerCase().includes(keyword))
  }

  renderSummary(filtered)
}

function renderSummary(mails) {
  const uniqueSenders = [...new Set(mails.map(m => m.sender))].filter(Boolean)
  const topSubjects = mails.slice(0, 5).map(m => m.subject)
  const recent = mails.slice(0, 10)

  countEl.textContent = mails.length
  uniqueEl.textContent = uniqueSenders.length

  subjectsEl.innerHTML = topSubjects.map(s => `<li>${s}</li>`).join("")
  recentEl.innerHTML = recent.map(m => `
    <div class="mail">
      <div class="sender">${m.sender}${m.unread ? " • <span style='color:#22c55e;'>Unread</span>" : ""}</div>
      <div class="subject">${m.subject}</div>
      <div class="snippet">${m.snippet}</div>
    </div>
  `).join("") || `<p style="color:#94a3b8;">ไม่พบอีเมลที่ตรงกับเงื่อนไข</p>`
}

// 🔁 Event listeners
dateFilterEl.addEventListener("change", renderFiltered)
readFilterEl.addEventListener("change", renderFiltered)
senderFilterEl.addEventListener("input", renderFiltered)
refreshBtn.addEventListener("click", loadMails)

loadMails()
