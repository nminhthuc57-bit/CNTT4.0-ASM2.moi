// =========================================================
// APP.JS - Logic chính của NoteSpace (CRUD, Search, LocalStorage, AI)
// =========================================================

const AUTH_STORAGE_KEY = "notespace_auth_user";
const NOTES_STORAGE_KEY = "notespace_notes_v1";
const GEMINI_KEY_STORAGE = "notespace_gemini_api_key";

// 1. KIỂM TRA ĐĂNG NHẬP TRƯỚC KHI VÀO TRANG CHỦ
const currentUser = localStorage.getItem(AUTH_STORAGE_KEY);
if (!currentUser) {
  window.location.href = "login.html";
}

// 2. KHỞI TẠO TRẠNG THÁI ỨNG DỤNG
let notes = [];
let activeCategory = "Tất cả";
let searchQuery = "";
let sortOrder = "updated-desc";
let lastAiGeneratedText = "";

// 3. NẠP DỮ LIỆU TỪ LOCALSTORAGE (HOẶC DỮ LIỆU MẪU LẦN ĐẦU)
function loadNotes() {
  const saved = localStorage.getItem(NOTES_STORAGE_KEY);
  if (saved) {
    try {
      notes = JSON.parse(saved);
    } catch (e) {
      notes = [...SAMPLE_NOTES];
      saveNotes();
    }
  } else {
    notes = [...SAMPLE_NOTES];
    saveNotes();
  }
}

function saveNotes() {
  localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

// Định dạng ngày giờ dễ đọc cho người Việt
function formatDateTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Chống lỗi XSS khi chèn văn bản người dùng vào HTML
function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Hiển thị thông báo Toast nhỏ gọn
function showToast(message) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${escapeHTML(message)}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// 4. CẬP NHẬT THỐNG KÊ & DANH SÁCH GHI CHÚ
function updateStats() {
  document.getElementById("countAll").textContent = notes.length;
  document.getElementById("countStudy").textContent = notes.filter((n) => n.category === "Học tập").length;
  document.getElementById("countPersonal").textContent = notes.filter((n) => n.category === "Cá nhân").length;
  document.getElementById("countWork").textContent = notes.filter((n) => n.category === "Công việc").length;

  document.getElementById("statTotal").textContent = notes.length;
  document.getElementById("statPinned").textContent = notes.filter((n) => n.pinned).length;
}

function getFilteredAndSortedNotes() {
  let filtered = [...notes];

  // Lọc theo danh mục
  if (activeCategory !== "Tất cả") {
    filtered = filtered.filter((n) => n.category === activeCategory);
  }

  // Lọc theo từ khóa tìm kiếm
  if (searchQuery.trim() !== "") {
    const q = searchQuery.toLowerCase().trim();
    filtered = filtered.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q)
    );
  }

  // Sắp xếp (luôn ưu tiên ghi chú được ghim lên đầu)
  filtered.sort((a, b) => {
    if (a.pinned !== b.pinned) {
      return a.pinned ? -1 : 1;
    }
    if (sortOrder === "updated-desc") {
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    }
    if (sortOrder === "created-desc") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    if (sortOrder === "created-asc") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    }
    if (sortOrder === "title-asc") {
      return a.title.localeCompare(b.title, "vi");
    }
    return 0;
  });

  return filtered;
}

function getCategoryClass(category) {
  if (category === "Học tập") return "cat-study";
  if (category === "Cá nhân") return "cat-personal";
  return "cat-work";
}

function renderNotes() {
  updateStats();
  const grid = document.getElementById("notesGrid");
  const emptyState = document.getElementById("emptyState");
  const list = getFilteredAndSortedNotes();

  document.getElementById("currentCategoryTitle").textContent =
    activeCategory === "Tất cả" ? "Tất cả ghi chú" : `Danh mục: ${activeCategory}`;
  document.getElementById("resultSubtitle").textContent = searchQuery
    ? `Tìm thấy ${list.length} ghi chú cho từ khóa "${searchQuery}"`
    : `Đang hiển thị ${list.length} ghi chú`;

  if (list.length === 0) {
    grid.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  grid.innerHTML = list
    .map(
      (note) => `
      <article class="note-card ${note.pinned ? "pinned" : ""}">
        <div>
          <div class="note-card-top">
            <span class="cat-pill ${getCategoryClass(note.category)}">${escapeHTML(note.category)}</span>
            <div class="note-card-actions">
              <button
                class="card-icon-btn ${note.pinned ? "pin-active" : ""}"
                title="${note.pinned ? "Bỏ ghim" : "Ghim ghi chú"}"
                onclick="togglePinNote('${note.id}')"
              >
                <i class="fa-solid fa-thumbtack"></i>
              </button>
              <button
                class="card-icon-btn"
                title="Chỉnh sửa ghi chú"
                onclick="openEditModal('${note.id}')"
              >
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button
                class="card-icon-btn delete-btn"
                title="Xóa ghi chú"
                onclick="deleteNote('${note.id}')"
              >
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>

          <h3 class="note-title">${escapeHTML(note.title)}</h3>
          <p class="note-excerpt">${escapeHTML(note.content)}</p>
        </div>

        <div class="note-card-footer">
          <span><i class="fa-regular fa-calendar-plus"></i> Tạo: ${formatDateTime(note.createdAt)}</span>
          <span><i class="fa-regular fa-clock"></i> Cập nhật: ${formatDateTime(note.updatedAt)}</span>
        </div>
      </article>
    `
    )
    .join("");
}

// 5. CÁC HÀM THÊM / SỬA / XÓA / GHIM GHI CHÚ
function openCreateModal() {
  document.getElementById("modalTitle").textContent = "Tạo ghi chú mới";
  document.getElementById("noteId").value = "";
  document.getElementById("noteTitle").value = "";
  document.getElementById("noteCategory").value =
    activeCategory !== "Tất cả" ? activeCategory : "Học tập";
  document.getElementById("noteContent").value = "";
  document.getElementById("notePinned").checked = false;
  document.getElementById("noteMetaInfo").classList.add("hidden");
  document.getElementById("noteModal").classList.remove("hidden");
  document.getElementById("noteTitle").focus();
}

window.openEditModal = function (id) {
  const note = notes.find((n) => n.id === id);
  if (!note) return;

  document.getElementById("modalTitle").textContent = "Chỉnh sửa ghi chú";
  document.getElementById("noteId").value = note.id;
  document.getElementById("noteTitle").value = note.title;
  document.getElementById("noteCategory").value = note.category;
  document.getElementById("noteContent").value = note.content;
  document.getElementById("notePinned").checked = Boolean(note.pinned);

  document.getElementById("modalCreatedAt").textContent = formatDateTime(note.createdAt);
  document.getElementById("modalUpdatedAt").textContent = formatDateTime(note.updatedAt);
  document.getElementById("noteMetaInfo").classList.remove("hidden");

  document.getElementById("noteModal").classList.remove("hidden");
};

window.deleteNote = function (id) {
  const note = notes.find((n) => n.id === id);
  if (!note) return;

  const confirmed = confirm(`Bạn có chắc chắn muốn xóa ghi chú "${note.title}" không?`);
  if (!confirmed) return;

  notes = notes.filter((n) => n.id !== id);
  saveNotes();
  renderNotes();
  showToast("Đã xóa ghi chú!");
};

window.togglePinNote = function (id) {
  const idx = notes.findIndex((n) => n.id === id);
  if (idx === -1) return;

  notes[idx].pinned = !notes[idx].pinned;
  notes[idx].updatedAt = new Date().toISOString();
  saveNotes();
  renderNotes();
  showToast(notes[idx].pinned ? "Đã ghim ghi chú lên đầu!" : "Đã bỏ ghim ghi chú.");
};

// 6. TRỢ LÝ AI (GEMINI API + CHẾ ĐỘ DEMO THÔNG MINH)
function updateAiModeUI() {
  const apiKey = localStorage.getItem(GEMINI_KEY_STORAGE) || "";
  const modeIndicator = document.getElementById("aiModeIndicator");
  const sidebarBadge = document.getElementById("aiStatusBadge");

  if (apiKey.trim() !== "") {
    modeIndicator.textContent = "Đã kết nối Gemini API";
    modeIndicator.className = "mode-pill live";
    sidebarBadge.textContent = "Gemini API";
    sidebarBadge.className = "status-live";
  } else {
    modeIndicator.textContent = "Chế độ Demo (Chưa nhập API Key)";
    modeIndicator.className = "mode-pill demo";
    sidebarBadge.textContent = "Chế độ Demo";
    sidebarBadge.className = "status-demo";
  }
}

function getNotesForAiScope(scope) {
  if (scope === "all") return notes;
  return notes.filter((n) => n.category === scope);
}

// Bộ phân tích Demo cục bộ khi chưa kết nối Gemini API
function runDemoAiAnalysis(action, targetNotes) {
  if (targetNotes.length === 0) {
    return "⚠️ [CHẾ ĐỘ DEMO] Không có ghi chú nào trong danh mục đã chọn để phân tích. Hãy thêm ghi chú trước!";
  }

  const headerNotice =
    "ℹ️ [CHẾ ĐỘ DEMO - Chưa kết nối Gemini API]
(Bạn có thể nhập Gemini API Key ở mục 'Cấu hình API Key' phía trên để dùng AI trực tuyến)
--------------------------------------------------

";

  if (action === "summarize") {
    const byCat = {
      "Học tập": targetNotes.filter((n) => n.category === "Học tập").length,
      "Công việc": targetNotes.filter((n) => n.category === "Công việc").length,
      "Cá nhân": targetNotes.filter((n) => n.category === "Cá nhân").length,
    };

    const highlights = targetNotes
      .slice(0, 5)
      .map((n, i) => `${i + 1}. [${n.category}] ${n.title}: ${n.content.split("
")[0].replace(/^-\s*/, "")}`)
      .join("
");

    return (
      headerNotice +
      `📌 TÓM TẮT TỔNG QUAN (${targetNotes.length} ghi chú):
` +
      `• Phân bổ: ${byCat["Học tập"]} Học tập | ${byCat["Công việc"]} Công việc | ${byCat["Cá nhân"]} Cá nhân.

` +
      `📖 CÁC NỘI DUNG TRỌNG TÂM:
${highlights}

` +
      `💡 Nhận xét: Bạn đang tập trung tốt vào các đầu việc học tập và dự án thực hành tại FPT Polytechnic.`
    );
  }

  if (action === "suggest") {
    const extractedTasks = [];
    targetNotes.forEach((n) => {
      const lines = n.content.split("
");
      lines.forEach((line) => {
        const clean = line.replace(/^[-•*]\s*/, "").trim();
        if (clean.length > 10 && extractedTasks.length < 7) {
          extractedTasks.push(`✅ [${n.category}] ${clean} (từ: "${n.title}")`);
        }
      });
    });

    return (
      headerNotice +
      `📝 DANH SÁCH CÔNG VIỆC CẦN LÀM ĐƯỢC ĐỀ XUẤT:

` +
      extractedTasks.join("
") +
      `

🎯 Gợi ý hành động: Hãy hoàn thành 2 đầu việc đầu tiên trong hôm nay để giảm tải deadline cuối tuần.`
    );
  }

  if (action === "prioritize") {
    const highPriority = targetNotes.filter(
      (n) =>
        n.pinned ||
        /deadline|thi|bảo vệ|nộp|gấp|trước|assignment|thực tập/i.test(n.title + " " + n.content)
    );
    const normalPriority = targetNotes.filter((n) => !highPriority.includes(n));

    const highList =
      highPriority.length > 0
        ? highPriority.map((n, i) => `  ${i + 1}. 🔥 ${n.title} [${n.category}]`).join("
")
        : "  (Chưa có ghi chú nào mang tính khẩn cấp)";

    const normalList =
      normalPriority.length > 0
        ? normalPriority.map((n, i) => `  ${i + 1}. 🌿 ${n.title} [${n.category}]`).join("
")
        : "  (Không có)";

    return (
      headerNotice +
      `📊 BẢNG SẮP XẾP CÔNG VIỆC THEO MA TRẬN ƯU TIÊN:

` +
      `1️⃣ MỨC ƯU TIÊN CAO (Làm ngay / Có deadline hoặc đã ghim):
${highList}

` +
      `2️⃣ MỨC ƯU TIÊN TRUNG BÌNH (Duy trì đều đặn):
${normalList}

` +
      `⏱️ Lời khuyên: Áp dụng kỹ thuật Pomodoro (25 phút tập trung, 5 phút nghỉ) cho nhóm Ưu tiên cao.`
    );
  }

  return "";
}

// Gọi Gemini API thật nếu người dùng đã nhập API Key
async function runGeminiApiAnalysis(apiKey, action, targetNotes) {
  if (targetNotes.length === 0) {
    return "Không có ghi chú nào trong danh mục đã chọn để AI phân tích.";
  }

  const notesText = targetNotes
    .map(
      (n, idx) =>
        `Ghi chú ${idx + 1} [${n.category}] - "${n.title}" (Cập nhật: ${formatDateTime(n.updatedAt)}):
${n.content}`
    )
    .join("

");

  const promptMap = {
    summarize:
      "Hãy tóm tắt ngắn gọn, súc tích bằng tiếng Việt các ý chính từ danh sách ghi chú của sinh viên FPT Polytechnic dưới đây. Trình bày rõ ràng theo gạch đầu dòng:",
    suggest:
      "Dựa trên các ghi chú dưới đây, hãy trích xuất và đề xuất danh sách các công việc cần làm (To-do list) cụ thể, thực tế bằng tiếng Việt cho sinh viên:",
    prioritize:
      "Hãy phân tích và sắp xếp các công việc/ghi chú dưới đây theo thứ tự ưu tiên (1. Khẩn cấp & Quan trọng, 2. Quan trọng nhưng chưa gấp, 3. Thói quen/Cá nhân) kèm lời khuyên quản lý thời gian ngắn gọn bằng tiếng Việt:",
  };

  const fullPrompt = `${promptMap[action]}

${notesText}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: fullPrompt }] }],
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const msg = errData?.error?.message || `HTTP ${response.status}`;
    throw new Error(msg);
  }

  const data = await response.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) {
    throw new Error("Không nhận được phản hồi văn bản từ Gemini API.");
  }
  return `✨ [KẾT QUẢ TỪ GOOGLE GEMINI API]
--------------------------------------------------

${reply}`;
}

async function handleAiAction(action) {
  const resultBox = document.getElementById("aiResultBox");
  const saveAiBtn = document.getElementById("saveAiToNoteBtn");
  const scope = document.getElementById("aiScopeSelect").value;
  const targetNotes = getNotesForAiScope(scope);
  const apiKey = (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim();

  document.querySelectorAll(".ai-action-card").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.aiAction === action);
  });

  saveAiBtn.classList.add("hidden");
  resultBox.innerHTML = `<p class="placeholder-text"><i class="fa-solid fa-spinner fa-spin"></i> Trợ lý AI đang phân tích ${targetNotes.length} ghi chú...</p>`;

  try {
    let output = "";
    if (apiKey) {
      output = await runGeminiApiAnalysis(apiKey, action, targetNotes);
    } else {
      // Giả lập độ trễ nhẹ để trải nghiệm mượt mà
      await new Promise((r) => setTimeout(r, 400));
      output = runDemoAiAnalysis(action, targetNotes);
    }
    lastAiGeneratedText = output;
    resultBox.textContent = output;
    saveAiBtn.classList.remove("hidden");
  } catch (error) {
    const fallback = runDemoAiAnalysis(action, targetNotes);
    lastAiGeneratedText = fallback;
    resultBox.textContent =
      `⚠️ Lỗi kết nối Gemini API (${error.message}). Hệ thống tự động chuyển sang Chế độ Demo:

` +
      fallback;
    saveAiBtn.classList.remove("hidden");
  }
}

// 7. GẮN SỰ KIỆN KHI DOM SẴN SÀNG
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("currentUserDisplay").textContent = currentUser;

  loadNotes();
  renderNotes();
  updateAiModeUI();

  const savedKey = localStorage.getItem(GEMINI_KEY_STORAGE) || "";
  document.getElementById("geminiApiKeyInput").value = savedKey;

  // Đăng xuất
  document.getElementById("logoutBtn").addEventListener("click", () => {
    if (confirm("Bạn muốn đăng xuất khỏi NoteSpace?")) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      window.location.href = "login.html";
    }
  });

  // Mở modal tạo ghi chú
  document.getElementById("newNoteBtn").addEventListener("click", openCreateModal);
  document.getElementById("emptyCreateBtn").addEventListener("click", openCreateModal);

  // Submit form thêm / sửa ghi chú
  document.getElementById("noteForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("noteId").value;
    const title = document.getElementById("noteTitle").value.trim();
    const category = document.getElementById("noteCategory").value;
    const content = document.getElementById("noteContent").value.trim();
    const pinned = document.getElementById("notePinned").checked;

    if (!title || !content) return;

    const nowISO = new Date().toISOString();

    if (id) {
      // Cập nhật ghi chú đã có
      const idx = notes.findIndex((n) => n.id === id);
      if (idx !== -1) {
        notes[idx] = {
          ...notes[idx],
          title,
          category,
          content,
          pinned,
          updatedAt: nowISO,
        };
        showToast("Đã cập nhật ghi chú!");
      }
    } else {
      // Thêm ghi chú mới
      const newNote = {
        id: "note-" + Date.now(),
        title,
        category,
        content,
        pinned,
        createdAt: nowISO,
        updatedAt: nowISO,
      };
      notes.unshift(newNote);
      showToast("Đã thêm ghi chú mới!");
    }

    saveNotes();
    renderNotes();
    document.getElementById("noteModal").classList.add("hidden");
  });

  // Chọn danh mục bên sidebar
  document.querySelectorAll(".category-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".category-item").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      renderNotes();

      // Đóng sidebar trên mobile sau khi chọn
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebarOverlay").classList.add("hidden");
    });
  });

  // Tìm kiếm ghi chú theo thời gian thực
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    clearSearchBtn.classList.toggle("hidden", searchQuery === "");
    renderNotes();
  });

  clearSearchBtn.addEventListener("click", () => {
    searchQuery = "";
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    renderNotes();
  });

  // Sắp xếp ghi chú
  document.getElementById("sortSelect").addEventListener("change", (e) => {
    sortOrder = e.target.value;
    renderNotes();
  });

  // Khôi phục dữ liệu mẫu
  document.getElementById("resetSampleBtn").addEventListener("click", () => {
    if (confirm("Khôi phục lại 10 ghi chú mẫu ban đầu? Các thay đổi hiện tại sẽ bị ghi đè.")) {
      notes = [...SAMPLE_NOTES];
      saveNotes();
      renderNotes();
      showToast("Đã khôi phục 10 ghi chú mẫu!");
    }
  });

  // Đóng mở Modal chung
  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => {
      const targetId = el.dataset.closeModal;
      document.getElementById(targetId).classList.add("hidden");
    });
  });

  // Mở Modal Trợ lý AI
  document.getElementById("openAiBtn").addEventListener("click", () => {
    document.getElementById("aiModal").classList.remove("hidden");
  });

  // Mở/đóng khu vực nhập Gemini API Key
  document.getElementById("toggleApiKeyArea").addEventListener("click", () => {
    document.getElementById("apiKeyCollapse").classList.toggle("hidden");
  });

  document.getElementById("saveApiKeyBtn").addEventListener("click", () => {
    const val = document.getElementById("geminiApiKeyInput").value.trim();
    localStorage.setItem(GEMINI_KEY_STORAGE, val);
    updateAiModeUI();
    showToast(val ? "Đã lưu Gemini API Key!" : "Đã chuyển về Chế độ Demo.");
  });

  document.getElementById("clearApiKeyBtn").addEventListener("click", () => {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
    document.getElementById("geminiApiKeyInput").value = "";
    updateAiModeUI();
    showToast("Đã xóa API Key, quay lại Chế độ Demo.");
  });

  // Các nút chức năng AI
  document.querySelectorAll(".ai-action-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      handleAiAction(btn.dataset.aiAction);
    });
  });

  // Lưu kết quả AI thành một ghi chú mới
  document.getElementById("saveAiToNoteBtn").addEventListener("click", () => {
    if (!lastAiGeneratedText) return;
    const nowISO = new Date().toISOString();
    notes.unshift({
      id: "note-" + Date.now(),
      title: `Tổng hợp từ Trợ lý AI (${new Date().toLocaleDateString("vi-VN")})`,
      category: "Học tập",
      content: lastAiGeneratedText,
      pinned: false,
      createdAt: nowISO,
      updatedAt: nowISO,
    });
    saveNotes();
    renderNotes();
    document.getElementById("aiModal").classList.add("hidden");
    showToast("Đã lưu kết quả AI thành ghi chú mới!");
  });

  // Responsive Mobile Sidebar Toggle
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");

  document.getElementById("menuToggleBtn").addEventListener("click", () => {
    sidebar.classList.toggle("open");
    overlay.classList.toggle("hidden");
  });

  overlay.addEventListener("click", () => {
    sidebar.classList.remove("open");
    overlay.classList.add("hidden");
  });
});
