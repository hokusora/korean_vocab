

(function() {
    // ============ CONSTANTS ============
    const STORAGE_KEY = 'korean-flashcard-app-data';
    const APP_VERSION = '1.0.0';

    // ============ DOM REFERENCES ============
    const mainContent = document.getElementById('main-content');
    const modalOverlay = document.getElementById('modal-overlay');
    const confirmOverlay = document.getElementById('confirm-overlay');
    const confirmMessage = document.getElementById('confirm-message');
    const confirmSubmessage = document.getElementById('confirm-submessage');
    const confirmCancelBtn = document.getElementById('confirm-cancel-btn');
    const confirmOkBtn = document.getElementById('confirm-ok-btn');
    const toastEl = document.getElementById('toast');

    // ============ STATE ============
    let state = {
        decks: [],
        currentView: 'deck-list',
        currentDeckId: null,
        studyIndex: 0,
        isFlipped: false,
        studyShuffled: false,
        studyOrder: [],
    };

    let pendingConfirmCallback = null;
    let toastTimer = null;

    // ============ DATA LAYER ============
    function loadData() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.decks)) {
                    state.decks = parsed.decks;
                }
            }
        } catch (e) {
            console.warn('Failed to load data:', e);
            state.decks = [];
        }
    }

    function saveData() {
        try {
            const data = { decks: state.decks, version: APP_VERSION };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.warn('Failed to save data:', e);
            showToast('⚠️ Không thể lưu dữ liệu. Bộ nhớ có thể đã đầy.');
        }
    }

    function generateId() {
        return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 9);
    }

    function getDeckById(deckId) {
        return state.decks.find(d => d.id === deckId);
    }

    function getCurrentDeck() {
        return state.currentDeckId ? getDeckById(state.currentDeckId) : null;
    }

    // ============ TOAST ============
    function showToast(message, duration = 2200) {
        if (toastTimer) clearTimeout(toastTimer);
        toastEl.textContent = message;
        toastEl.classList.add('show');
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('show');
            toastTimer = null;
        }, duration);
    }

    // ============ CONFIRMATION DIALOG ============
    function showConfirm(message, submessage, onConfirm) {
        confirmMessage.textContent = message;
        confirmSubmessage.textContent = submessage || '';
        pendingConfirmCallback = onConfirm;
        confirmOverlay.classList.remove('hidden');
        confirmOkBtn.focus();
    }

    function hideConfirm() {
        confirmOverlay.classList.add('hidden');
        pendingConfirmCallback = null;
    }

    confirmCancelBtn.addEventListener('click', hideConfirm);
    confirmOkBtn.addEventListener('click', () => {
        if (pendingConfirmCallback) {
            pendingConfirmCallback();
            pendingConfirmCallback = null;
        }
        confirmOverlay.classList.add('hidden');
    });
    confirmOverlay.addEventListener('click', (e) => {
        if (e.target === confirmOverlay) hideConfirm();
    });

    // ============ MODAL ============
    function showModal(htmlContent) {
        modalOverlay.innerHTML = `
            <div class="glass-modal p-6 sm:p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto animate-scale-in">
                ${htmlContent}
            </div>
        `;
        modalOverlay.classList.remove('hidden');
        modalOverlay.addEventListener('click', function handler(e) {
            if (e.target === modalOverlay) {
                closeModal();
                modalOverlay.removeEventListener('click', handler);
            }
        });
    }

    function closeModal() {
        modalOverlay.classList.add('hidden');
        modalOverlay.innerHTML = '';
    }

    // ============ RENDER: DECK LIST ============
    function renderDeckListView() {
        state.currentView = 'deck-list';
        state.currentDeckId = null;
        state.studyIndex = 0;
        state.isFlipped = false;

        const decks = state.decks;
        let decksHTML = '';

        if (decks.length === 0) {
            decksHTML = `
                <div class="text-center py-16 animate-slide-up">
                    <div class="text-6xl mb-4">📚</div>
                    <h2 class="text-xl sm:text-2xl font-bold text-purple-800/70 mb-2">Chưa có bộ thẻ nào</h2>
                    <p class="text-purple-600/50 mb-6">Tạo bộ thẻ đầu tiên để bắt đầu học từ vựng tiếng Hàn!</p>
                    <button onclick="window._createDeck()" class="btn-primary text-lg px-8 py-3">✨ Tạo Bộ Thẻ Đầu Tiên</button>
                </div>
            `;
        } else {
            decksHTML = `
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                    ${decks.map(deck => `
                        <div class="glass-card p-5 sm:p-6 cursor-pointer group animate-slide-up"
                             onclick="window._openDeck('${deck.id}')">
                            <div class="flex items-start justify-between mb-3">
                                <h3 class="font-bold text-lg text-purple-900/80 truncate flex-1 mr-2">${escapeHtml(deck.name)}</h3>
                                <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-100/60 text-purple-700 whitespace-nowrap">${deck.cards.length} thẻ</span>
                            </div>
                            <p class="text-sm text-purple-600/50 mb-4">${deck.cards.length > 0 ? `${deck.cards.length} từ vựng` : 'Chưa có thẻ nào'}</p>
                            <div class="flex gap-2 flex-wrap">
                                <button onclick="event.stopPropagation(); window._studyDeck('${deck.id}')"
                                        class="btn-primary text-sm px-4 py-2 flex-1 min-w-[80px]"
                                        ${deck.cards.length === 0 ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>📖 Học</button>
                                <button onclick="event.stopPropagation(); window._editDeckName('${deck.id}')" class="btn-icon text-sm">✏️</button>
                                <button onclick="event.stopPropagation(); window._deleteDeck('${deck.id}')" class="btn-icon text-sm hover:bg-red-100/60">🗑️</button>
                            </div>
                        </div>
                    `).join('')}
                    <div class="glass-card p-5 sm:p-6 cursor-pointer flex flex-col items-center justify-center text-center min-h-[180px] border-dashed border-2 border-purple-300/40 hover:border-purple-400/60"
                         onclick="window._createDeck()">
                        <div class="text-4xl mb-2">＋</div>
                        <p class="font-semibold text-purple-700/60">Tạo Bộ Thẻ Mới</p>
                    </div>
                </div>
            `;
        }

        mainContent.innerHTML = `
            <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h2 class="text-2xl sm:text-3xl font-bold text-purple-900/70">📁 Bộ Thẻ Của Tôi</h2>
                ${decks.length > 0 ? `<button onclick="window._createDeck()" class="btn-primary">＋ Tạo Bộ Thẻ</button>` : ''}
            </div>
            ${decksHTML}
        `;
    }

    // ============ RENDER: DECK DETAIL ============
    function renderDeckDetailView(deckId) {
        const deck = getDeckById(deckId);
        if (!deck) {
            showToast('⚠️ Không tìm thấy bộ thẻ.');
            renderDeckListView();
            return;
        }
        state.currentView = 'deck-detail';
        state.currentDeckId = deckId;
        state.studyIndex = 0;
        state.isFlipped = false;

        const cardsHTML = deck.cards.length === 0 ? `
            <div class="text-center py-10 animate-slide-up">
                <div class="text-5xl mb-3">🃏</div>
                <p class="text-purple-700/50 font-medium">Chưa có thẻ nào trong bộ này.</p>
                <p class="text-sm text-purple-600/40">Thêm thẻ đầu tiên bằng form bên dưới.</p>
            </div>
        ` : `
            <div class="space-y-3">
                ${deck.cards.map((card, index) => `
                    <div class="glass-card p-4 flex flex-col sm:flex-row sm:items-center gap-3 animate-slide-up" style="animation-delay: ${index * 0.04}s;">
                        <div class="flex-1 min-w-0">
                            <p class="font-bold text-lg text-purple-900/80">${escapeHtml(card.korean)}</p>
                            <p class="text-sm text-purple-600/60">${escapeHtml(card.romanization)}</p>
                            <p class="text-sm text-gray-700 mt-1">🇻🇳 ${escapeHtml(card.vietnamese)}</p>
                            ${card.note ? `<p class="text-xs text-purple-500/50 mt-1 italic">📝 ${escapeHtml(card.note)}</p>` : ''}
                        </div>
                        <div class="flex gap-2 flex-shrink-0">
                            <button onclick="window._editCard('${deckId}', '${card.id}')" class="btn-icon text-xs w-9 h-9">✏️</button>
                            <button onclick="window._deleteCard('${deckId}', '${card.id}')" class="btn-icon text-xs w-9 h-9 hover:bg-red-100/60">🗑️</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        mainContent.innerHTML = `
            <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                    <button onclick="window._goToDeckList()" class="btn-icon w-10 h-10 text-lg">←</button>
                    <h2 class="text-xl sm:text-2xl font-bold text-purple-900/70 truncate max-w-[250px] sm:max-w-md">${escapeHtml(deck.name)}</h2>
                    <span class="text-sm font-semibold px-3 py-1 rounded-full bg-purple-100/60 text-purple-700">${deck.cards.length} thẻ</span>
                </div>
                <div class="flex gap-2 flex-wrap">
                    ${deck.cards.length > 0 ? `<button onclick="window._studyDeck('${deckId}')" class="btn-primary">📖 Học Ngay</button>` : ''}
                    <button onclick="window._addCard('${deckId}')" class="btn-ghost">＋ Thêm Thẻ</button>
                </div>
            </div>
            <div class="glass-card p-4 sm:p-5 mb-6 animate-slide-down">
                <h3 class="font-semibold text-purple-800/70 mb-3 text-sm uppercase tracking-wide">✨ Thêm Thẻ Nhanh</h3>
                <form id="quick-add-card-form" onsubmit="window._handleQuickAdd(event, '${deckId}')" class="space-y-3">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input type="text" id="quick-korean" placeholder="Từ tiếng Hàn *" required class="input-glass" autocomplete="off">
                        <input type="text" id="quick-romanization" placeholder="Phiên âm (Romanization)" class="input-glass" autocomplete="off">
                        <input type="text" id="quick-vietnamese" placeholder="Nghĩa tiếng Việt *" required class="input-glass sm:col-span-2" autocomplete="off">
                        <input type="text" id="quick-note" placeholder="Ghi chú / Ví dụ (tùy chọn)" class="input-glass sm:col-span-2" autocomplete="off">
                    </div>
                    <button type="submit" class="btn-primary w-full sm:w-auto">✅ Thêm Thẻ</button>
                </form>
            </div>
            <h3 class="font-semibold text-purple-800/60 mb-3 text-sm uppercase tracking-wide">📋 Danh Sách Thẻ</h3>
            ${cardsHTML}
        `;
    }

    // ============ RENDER: STUDY MODE ============
    function renderStudyView(deckId) {
        const deck = getDeckById(deckId);
        if (!deck || deck.cards.length === 0) {
            showToast('⚠️ Bộ thẻ trống, không thể học.');
            renderDeckDetailView(deckId);
            return;
        }
        state.currentView = 'study';
        state.currentDeckId = deckId;
        state.studyIndex = 0;
        state.isFlipped = false;
        state.studyShuffled = false;
        state.studyOrder = deck.cards.map((_, i) => i);
        renderStudyCard();
    }

    function renderStudyCard() {
        const deck = getCurrentDeck();
        if (!deck || state.studyOrder.length === 0) {
            renderDeckDetailView(state.currentDeckId);
            return;
        }
        const totalCards = state.studyOrder.length;
        const currentPosition = state.studyIndex;
        const cardIndex = state.studyOrder[currentPosition];
        const card = deck.cards[cardIndex];
        const isFlipped = state.isFlipped;

        if (!card) {
            state.studyIndex = 0;
            state.isFlipped = false;
            renderStudyCard();
            return;
        }

        const progressPercent = totalCards > 0 ? ((currentPosition + 1) / totalCards) * 100 : 0;

        mainContent.innerHTML = `
            <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
                <button onclick="window._exitStudy()" class="btn-ghost text-sm px-4 py-2">← Thoát</button>
                <div class="text-center">
                    <p class="text-sm text-purple-600/50 font-medium">${escapeHtml(deck.name)}</p>
                    <p class="text-lg font-bold text-purple-800/70">${currentPosition + 1} / ${totalCards}</p>
                </div>
                <button onclick="window._shuffleStudy()" class="btn-ghost text-sm px-4 py-2">${state.studyShuffled ? '🔀 Đã trộn' : '🔀 Trộn'}</button>
            </div>
            <div class="w-full h-2 bg-white/40 rounded-full mb-8 overflow-hidden backdrop-blur-sm">
                <div class="h-full rounded-full transition-all duration-500 ease-out" style="width: ${progressPercent}%; background: linear-gradient(90deg, #ec4899, #a855f7, #7c3aed);"></div>
            </div>
            <div class="flex justify-center mb-6">
                <div class="card-3d-scene" onclick="window._flipCard()" tabindex="0" onkeydown="if(event.key===' '||event.key==='Enter'){event.preventDefault();window._flipCard();}">
                    <div class="card-3d-inner ${isFlipped ? 'flipped' : ''}" id="study-card-inner">
                        <div class="card-face card-front">
                            <p class="text-xs uppercase tracking-widest text-purple-500/60 mb-3">🇰🇷 Tiếng Hàn</p>
                            <p class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-purple-900 mb-3 text-center leading-tight" style="font-family: 'Noto Sans KR', 'Inter', system-ui, sans-serif;">${escapeHtml(card.korean)}</p>
                            <p class="text-lg sm:text-xl text-purple-600/70 font-medium">${escapeHtml(card.romanization || '')}</p>
                            <p class="text-xs text-purple-400/50 mt-4">👆 Nhấn hoặc phím Space để lật</p>
                        </div>
                        <div class="card-face card-back">
                            <p class="text-xs uppercase tracking-widest text-purple-500/60 mb-3">🇻🇳 Tiếng Việt</p>
                            <p class="text-2xl sm:text-3xl md:text-4xl font-bold text-purple-900 mb-3 text-center leading-tight">${escapeHtml(card.vietnamese)}</p>
                            ${card.note ? `<p class="text-sm text-purple-600/60 italic text-center max-w-xs">📝 ${escapeHtml(card.note)}</p>` : ''}
                            <p class="text-xs text-purple-400/50 mt-4">👆 Nhấn hoặc phím Space để lật lại</p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="flex items-center justify-center gap-3 sm:gap-5 flex-wrap">
                <button onclick="window._prevCard()" class="btn-icon w-12 h-12 sm:w-14 sm:h-14 text-xl sm:text-2xl" ${currentPosition === 0 ? 'disabled style="opacity:0.4;cursor:not-allowed;"' : ''}>◀</button>
                <button onclick="window._flipCard()" class="btn-primary text-lg px-6 py-3 sm:px-8 sm:py-3.5">🔄 Lật Thẻ</button>
                <button onclick="window._nextCard()" class="btn-icon w-12 h-12 sm:w-14 sm:h-14 text-xl sm:text-2xl" ${currentPosition >= totalCards - 1 ? 'disabled style="opacity:0.4;cursor:not-allowed;"' : ''}>▶</button>
            </div>
            <div class="text-center mt-6 text-xs text-purple-500/40 space-x-3">
                <span>⌨️ <kbd class="px-1.5 py-0.5 bg-white/40 rounded text-purple-600/60">Space</kbd> Lật</span>
                <span><kbd class="px-1.5 py-0.5 bg-white/40 rounded text-purple-600/60">← →</kbd> Di chuyển</span>
                <span><kbd class="px-1.5 py-0.5 bg-white/40 rounded text-purple-600/60">Esc</kbd> Thoát</span>
            </div>
            ${currentPosition >= totalCards - 1 && isFlipped ? `
                <div class="text-center mt-8 animate-bounce-gentle">
                    <p class="text-2xl mb-2">🎉</p>
                    <p class="text-lg font-bold text-purple-800/70">Bạn đã hoàn thành bộ thẻ!</p>
                    <p class="text-sm text-purple-600/50 mb-3">Tuyệt vời! Hãy ôn tập thường xuyên nhé.</p>
                    <button onclick="window._restartStudy()" class="btn-primary">🔄 Học Lại</button>
                </div>
            ` : ''}
        `;
        setTimeout(() => {
            const cardScene = document.querySelector('.card-3d-scene');
            if (cardScene) cardScene.focus();
        }, 100);
    }

    function updateStudyCardDOM() {
        const innerEl = document.getElementById('study-card-inner');
        if (innerEl) {
            innerEl.classList.toggle('flipped', state.isFlipped);
        }
        // Cập nhật thanh tiến trình và nút nếu cần (đơn giản nhất là render lại)
        // Nhưng để mượt, chúng ta chỉ lật thẻ và giữ nguyên DOM khác.
    }

    // ============ STUDY ACTIONS ============
    function flipCard() {
        if (state.currentView !== 'study') return;
        state.isFlipped = !state.isFlipped;
        updateStudyCardDOM();
        const deck = getCurrentDeck();
        if (deck && state.studyIndex >= state.studyOrder.length - 1 && state.isFlipped) {
            setTimeout(() => renderStudyCard(), 400);
        }
    }

    function nextCard() {
        if (state.currentView !== 'study') return;
        if (state.studyIndex < state.studyOrder.length - 1) {
            state.studyIndex++;
            state.isFlipped = false;
            renderStudyCard();
        }
    }

    function prevCard() {
        if (state.currentView !== 'study') return;
        if (state.studyIndex > 0) {
            state.studyIndex--;
            state.isFlipped = false;
            renderStudyCard();
        }
    }

    function shuffleStudy() {
        if (state.currentView !== 'study') return;
        state.studyShuffled = !state.studyShuffled;
        if (state.studyShuffled) {
            const arr = [...state.studyOrder];
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            state.studyOrder = arr;
        } else {
            const deck = getCurrentDeck();
            if (deck) state.studyOrder = deck.cards.map((_, i) => i);
        }
        state.studyIndex = 0;
        state.isFlipped = false;
        renderStudyCard();
        showToast(state.studyShuffled ? '🔀 Đã trộn thẻ!' : '📋 Đã khôi phục thứ tự gốc.');
    }

    function restartStudy() {
        state.studyIndex = 0;
        state.isFlipped = false;
        if (!state.studyShuffled) {
            const deck = getCurrentDeck();
            if (deck) state.studyOrder = deck.cards.map((_, i) => i);
        }
        renderStudyCard();
    }

    function exitStudy() {
        if (state.currentDeckId) {
            renderDeckDetailView(state.currentDeckId);
        } else {
            renderDeckListView();
        }
    }

    // ============ DECK ACTIONS ============
    function createDeck() {
        showModal(`
            <h3 class="text-xl font-bold text-purple-800/70 mb-4">✨ Tạo Bộ Thẻ Mới</h3>
            <form id="create-deck-form" onsubmit="window._handleCreateDeck(event)" class="space-y-4">
                <input type="text" id="new-deck-name" placeholder="Tên bộ thẻ (VD: TOPIK I...)" class="input-glass text-lg" required autocomplete="off" autofocus>
                <div class="flex gap-3 justify-end flex-wrap">
                    <button type="button" onclick="window._closeModal()" class="btn-ghost">Hủy</button>
                    <button type="submit" class="btn-primary">✅ Tạo</button>
                </div>
            </form>
        `);
        setTimeout(() => document.getElementById('new-deck-name')?.focus(), 150);
    }

    function handleCreateDeck(event) {
        event.preventDefault();
        const name = document.getElementById('new-deck-name')?.value?.trim();
        if (!name) return;
        const newDeck = {
            id: generateId(),
            name: name,
            cards: [],
            createdAt: new Date().toISOString(),
        };
        state.decks.unshift(newDeck);
        saveData();
        closeModal();
        renderDeckListView();
        showToast(`✅ Đã tạo bộ thẻ "${name}"!`);
    }

    function editDeckName(deckId) {
        const deck = getDeckById(deckId);
        if (!deck) return;
        showModal(`
            <h3 class="text-xl font-bold text-purple-800/70 mb-4">✏️ Đổi Tên Bộ Thẻ</h3>
            <form id="edit-deck-form" onsubmit="window._handleEditDeckName(event, '${deckId}')" class="space-y-4">
                <input type="text" id="edit-deck-name" value="${escapeHtml(deck.name)}" class="input-glass text-lg" required autocomplete="off" autofocus>
                <div class="flex gap-3 justify-end flex-wrap">
                    <button type="button" onclick="window._closeModal()" class="btn-ghost">Hủy</button>
                    <button type="submit" class="btn-primary">💾 Lưu</button>
                </div>
            </form>
        `);
        setTimeout(() => {
            const input = document.getElementById('edit-deck-name');
            if (input) { input.focus(); input.select(); }
        }, 150);
    }

    function handleEditDeckName(event, deckId) {
        event.preventDefault();
        const deck = getDeckById(deckId);
        if (!deck) return;
        const name = document.getElementById('edit-deck-name')?.value?.trim();
        if (!name) return;
        deck.name = name;
        saveData();
        closeModal();
        if (state.currentView === 'deck-detail' && state.currentDeckId === deckId) {
            renderDeckDetailView(deckId);
        } else {
            renderDeckListView();
        }
        showToast(`✅ Đã đổi tên thành "${name}"!`);
    }

    function deleteDeck(deckId) {
        const deck = getDeckById(deckId);
        if (!deck) return;
        showConfirm(
            `Xóa bộ thẻ "${deck.name}"?`,
            `Tất cả ${deck.cards.length} thẻ sẽ bị xóa vĩnh viễn.`,
            () => {
                state.decks = state.decks.filter(d => d.id !== deckId);
                saveData();
                if (state.currentDeckId === deckId) renderDeckListView();
                else renderDeckListView();
                showToast(`🗑️ Đã xóa bộ thẻ "${deck.name}".`);
            }
        );
    }

    function openDeck(deckId) {
        renderDeckDetailView(deckId);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function studyDeck(deckId) {
        const deck = getDeckById(deckId);
        if (!deck || deck.cards.length === 0) {
            showToast('⚠️ Bộ thẻ trống. Hãy thêm thẻ trước khi học.');
            return;
        }
        renderStudyView(deckId);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function goToDeckList() {
        renderDeckListView();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // ============ CARD ACTIONS ============
    function addCard(deckId) {
        const deck = getDeckById(deckId);
        if (!deck) return;
        showModal(`
            <h3 class="text-xl font-bold text-purple-800/70 mb-4">➕ Thêm Thẻ Mới</h3>
            <form id="add-card-form" onsubmit="window._handleAddCard(event, '${deckId}')" class="space-y-4">
                <input type="text" id="card-korean" placeholder="Từ tiếng Hàn *" class="input-glass" required autocomplete="off" autofocus>
                <input type="text" id="card-romanization" placeholder="Phiên âm" class="input-glass" autocomplete="off">
                <input type="text" id="card-vietnamese" placeholder="Nghĩa tiếng Việt *" class="input-glass" required autocomplete="off">
                <input type="text" id="card-note" placeholder="Ghi chú / Ví dụ" class="input-glass" autocomplete="off">
                <div class="flex gap-3 justify-end flex-wrap">
                    <button type="button" onclick="window._closeModal()" class="btn-ghost">Hủy</button>
                    <button type="submit" class="btn-primary">✅ Thêm</button>
                </div>
            </form>
        `);
        setTimeout(() => document.getElementById('card-korean')?.focus(), 150);
    }

    function handleAddCard(event, deckId) {
        event.preventDefault();
        const deck = getDeckById(deckId);
        if (!deck) return;
        const korean = document.getElementById('card-korean')?.value?.trim();
        const romanization = document.getElementById('card-romanization')?.value?.trim() || '';
        const vietnamese = document.getElementById('card-vietnamese')?.value?.trim();
        const note = document.getElementById('card-note')?.value?.trim() || '';
        if (!korean || !vietnamese) return;
        deck.cards.push({
            id: generateId(),
            korean,
            romanization,
            vietnamese,
            note,
        });
        saveData();
        closeModal();
        renderDeckDetailView(deckId);
        showToast('✅ Đã thêm thẻ mới!');
    }

    function handleQuickAdd(event, deckId) {
        event.preventDefault();
        const deck = getDeckById(deckId);
        if (!deck) return;
        const korean = document.getElementById('quick-korean')?.value?.trim();
        const romanization = document.getElementById('quick-romanization')?.value?.trim() || '';
        const vietnamese = document.getElementById('quick-vietnamese')?.value?.trim();
        const note = document.getElementById('quick-note')?.value?.trim() || '';
        if (!korean || !vietnamese) return;
        deck.cards.push({
            id: generateId(),
            korean,
            romanization,
            vietnamese,
            note,
        });
        saveData();
        renderDeckDetailView(deckId);
        showToast('✅ Đã thêm thẻ mới!');
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }

    function editCard(deckId, cardId) {
        const deck = getDeckById(deckId);
        if (!deck) return;
        const card = deck.cards.find(c => c.id === cardId);
        if (!card) return;
        showModal(`
            <h3 class="text-xl font-bold text-purple-800/70 mb-4">✏️ Sửa Thẻ</h3>
            <form id="edit-card-form" onsubmit="window._handleEditCard(event, '${deckId}', '${cardId}')" class="space-y-4">
                <input type="text" id="edit-card-korean" value="${escapeHtml(card.korean)}" class="input-glass" required autocomplete="off" autofocus>
                <input type="text" id="edit-card-romanization" value="${escapeHtml(card.romanization)}" class="input-glass" autocomplete="off">
                <input type="text" id="edit-card-vietnamese" value="${escapeHtml(card.vietnamese)}" class="input-glass" required autocomplete="off">
                <input type="text" id="edit-card-note" value="${escapeHtml(card.note)}" class="input-glass" autocomplete="off">
                <div class="flex gap-3 justify-end flex-wrap">
                    <button type="button" onclick="window._closeModal()" class="btn-ghost">Hủy</button>
                    <button type="submit" class="btn-primary">💾 Lưu</button>
                </div>
            </form>
        `);
        setTimeout(() => {
            const input = document.getElementById('edit-card-korean');
            if (input) { input.focus(); input.select(); }
        }, 150);
    }

    function handleEditCard(event, deckId, cardId) {
        event.preventDefault();
        const deck = getDeckById(deckId);
        if (!deck) return;
        const card = deck.cards.find(c => c.id === cardId);
        if (!card) return;
        const korean = document.getElementById('edit-card-korean')?.value?.trim();
        const romanization = document.getElementById('edit-card-romanization')?.value?.trim() || '';
        const vietnamese = document.getElementById('edit-card-vietnamese')?.value?.trim();
        const note = document.getElementById('edit-card-note')?.value?.trim() || '';
        if (!korean || !vietnamese) return;
        card.korean = korean;
        card.romanization = romanization;
        card.vietnamese = vietnamese;
        card.note = note;
        saveData();
        closeModal();
        if (state.currentView === 'deck-detail' && state.currentDeckId === deckId) renderDeckDetailView(deckId);
        if (state.currentView === 'study' && state.currentDeckId === deckId) renderStudyCard();
        showToast('✅ Đã cập nhật thẻ!');
    }

    function deleteCard(deckId, cardId) {
        const deck = getDeckById(deckId);
        if (!deck) return;
        const card = deck.cards.find(c => c.id === cardId);
        if (!card) return;
        showConfirm(
            `Xóa thẻ "${card.korean}"?`,
            'Thẻ này sẽ bị xóa vĩnh viễn.',
            () => {
                deck.cards = deck.cards.filter(c => c.id !== cardId);
                saveData();
                if (state.currentView === 'deck-detail' && state.currentDeckId === deckId) renderDeckDetailView(deckId);
                if (state.currentView === 'study' && state.currentDeckId === deckId) {
                    state.studyOrder = deck.cards.map((_, i) => i);
                    if (state.studyIndex >= deck.cards.length) state.studyIndex = Math.max(0, deck.cards.length - 1);
                    if (deck.cards.length === 0) {
                        renderDeckDetailView(deckId);
                        showToast('🗑️ Đã xóa thẻ. Bộ thẻ hiện trống.');
                        return;
                    }
                    state.isFlipped = false;
                    renderStudyCard();
                }
                showToast('🗑️ Đã xóa thẻ.');
            }
        );
    }

    // ============ UTILITY ============
    function escapeHtml(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ============ KEYBOARD SHORTCUTS ============
    function handleKeyboard(event) {
        if (state.currentView === 'study') {
            if (event.key === ' ' || event.code === 'Space') {
                event.preventDefault();
                flipCard();
                return;
            }
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                event.preventDefault();
                nextCard();
                return;
            }
            if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                event.preventDefault();
                prevCard();
                return;
            }
            if (event.key === 'Escape') {
                event.preventDefault();
                exitStudy();
                return;
            }
        }
        if (event.key === 'Escape') {
            if (!modalOverlay.classList.contains('hidden')) {
                event.preventDefault();
                closeModal();
                return;
            }
            if (!confirmOverlay.classList.contains('hidden')) {
                event.preventDefault();
                hideConfirm();
                return;
            }
        }
    }

    // ============ GLOBAL EXPOSURE ============
    window._createDeck = createDeck;
    window._handleCreateDeck = handleCreateDeck;
    window._editDeckName = editDeckName;
    window._handleEditDeckName = handleEditDeckName;
    window._deleteDeck = deleteDeck;
    window._openDeck = openDeck;
    window._studyDeck = studyDeck;
    window._goToDeckList = goToDeckList;
    window._addCard = addCard;
    window._handleAddCard = handleAddCard;
    window._handleQuickAdd = handleQuickAdd;
    window._editCard = editCard;
    window._handleEditCard = handleEditCard;
    window._deleteCard = deleteCard;
    window._flipCard = flipCard;
    window._nextCard = nextCard;
    window._prevCard = prevCard;
    window._shuffleStudy = shuffleStudy;
    window._restartStudy = restartStudy;
    window._exitStudy = exitStudy;
    window._closeModal = closeModal;

    // ============ INIT ============
    function init() {
        loadData();
        renderDeckListView();
        document.addEventListener('keydown', handleKeyboard);
        console.log(`%c🇰🇷 Korean Flashcard App %cv${APP_VERSION}%c ready!`, 'font-size:1.2em;font-weight:bold;', 'font-size:0.9em;color:#a855f7;', '');
        console.log('%c💾 Data stored in LocalStorage | ⌨️ Keyboard shortcuts active', 'color:#7c3aed;');
    }

    init();
})();