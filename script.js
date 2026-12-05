/* eslint-env browser */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

    // --- Element Selection ---
    const modeSelectionContainer = document.getElementById('mode-selection-container');
    const studyModeWrapper = document.getElementById('study-mode-wrapper');
    const modeButtons = document.querySelectorAll('.mode-button');
    const changeModeButton = document.getElementById('change-mode-button');
    const langSelect = document.getElementById('lang-select');
    const homeLangSelect = document.getElementById('home-lang-select');
    const reviewStarter = document.getElementById('review-starter');
    const cardContainer = document.getElementById('flashcard-container');
    const categoryFilterButton = document.getElementById('category-filter-button');
    const categoryFilterList = document.getElementById('category-filter-list');
    const prevCardButton = document.getElementById('prev-card-button');
    const nextCardButton = document.getElementById('next-card-button');
    const cardCounter = document.getElementById('card-counter');
    const shuffleCheckbox = document.getElementById('shuffle-checkbox');
    const toggles = {
        lang1: document.getElementById('toggle-lang1'), lang2: document.getElementById('toggle-lang2'), lang3: document.getElementById('toggle-lang3'),
        ex1: document.getElementById('toggle-ex1'), ex2: document.getElementById('toggle-ex2'), ex3: document.getElementById('toggle-ex3'),
    };
    const reviewContainer = document.getElementById('review-mode-container');
    const startQuizButton = document.getElementById('start-quiz-button');
    const startSrsReviewButton = document.getElementById('start-srs-review-button');
    const exitReviewButton = document.getElementById('exit-review-button');
    const reviewQuestionEl = document.getElementById('review-question');
    const reviewChoicesEl = document.getElementById('review-choices');
    const reviewFeedbackEl = document.getElementById('review-feedback');
    const reviewTitleEl = document.getElementById('review-title');
    const reviewCounterEl = document.getElementById('review-counter');
    const quizChoiceArea = document.getElementById('quiz-choice-area');
    const srsCardArea = document.getElementById('srs-card-area');
    const reviewAnswerEl = document.getElementById('review-answer');
    const showAnswerButton = document.getElementById('show-answer-button');
    const srsFeedbackButtons = document.getElementById('srs-feedback-buttons');
    const srsCorrectButton = document.getElementById('srs-correct-button');
    const srsIncorrectButton = document.getElementById('srs-incorrect-button');
    const relationModal = document.getElementById('relation-modal');
    const relationModalTitle = document.getElementById('relation-modal-title');
    const relationModalResults = document.getElementById('relation-modal-results');
    const closeRelationModalButton = document.getElementById('close-relation-modal-button');
    const toggleDisplayButton = document.getElementById('toggle-display-button');
    const displayTogglesContainer = document.getElementById('display-toggles-container');
    const infoButton = document.getElementById('info-button');
    const infoModal = document.getElementById('info-modal');
    const closeInfoModalButton = document.getElementById('close-info-modal-button');
    const normalDisplayToggles = document.getElementById('normal-display-toggles');
    const ankiDisplayToggles = document.getElementById('anki-display-toggles');
    const ankiDeckPanel = document.getElementById('anki-deck-panel');
    const ankiDeckSelect = document.getElementById('anki-deck-select');
    const ankiImportButton = document.getElementById('anki-import-button');
    const ankiDeleteDeckButton = document.getElementById('anki-delete-deck-button');
    const ankiFileInput = document.getElementById('anki-file-input');
    const ankiStatusMessage = document.getElementById('anki-status-message');
    const ankiToggles = {
        front: document.getElementById('anki-toggle-front'),
        ruby: document.getElementById('anki-toggle-ruby'),
        back: document.getElementById('anki-toggle-back'),
        example: document.getElementById('anki-toggle-example'),
        grammar: document.getElementById('anki-toggle-grammar'),
        romaji: document.getElementById('anki-toggle-romaji'),
    };

    // --- Global State ---
    let wordList = [], displayList = [];
    let learningMode = 'vi', currentUiLang = 'en';
    let selectedCategories = [];
    let currentIndex = 0, nextClickCount = 0;
    let quizTimerId = null;
    const WORDS_DATA_VERSION = '2025-09-17-v2';

    // --- Anki State ---
    let ankiDecks = [];
    let activeAnkiDeckId = null;
    let ankiAnswerRevealed = false;
    let sqlJsPromise = null;
    let activeAudioPlayer = null;
    const mediaBlobUrlCache = new Map();
    const ANKI_DB_NAME = 'PolyglotAnkiDecksDB';
    const ANKI_DB_VERSION = 1;
    const GDRIVE_API_KEY = 'AIzaSyBkYiBemEAHLSiOgkbswFjpBycXcCaxzpY';

    // --- SRS Configuration ---
    const srsIntervals = [1, 3, 7, 14, 30, 90, 180, 365];

    // --- Translations ---
    const uiStrings = {
        appTitle: { ja: '多言語学習', en: 'Polyglot Flashcards', vi: 'Học đa ngôn ngữ' },
        startSrsReviewButton: { ja: '今日の復習 (SRS)', en: 'Today\'s Review (SRS)', vi: 'Ôn tập hôm nay (SRS)' },
        startQuizButton: { ja: 'このリストでクイズ', en: 'Quiz This List', vi: 'Trắc nghiệm danh sách này' },
        srsReviewTitle: { ja: 'SRS復習', en: 'SRS Review', vi: 'Ôn tập SRS' },
        quizTitle: { ja: 'クイズ', en: 'Quiz', vi: 'Trắc nghiệm' },
        showAnswer: { ja: '答えを見る', en: 'Show Answer', vi: 'Xem đáp án' },
        correctButton: { ja: '覚えた', en: 'Memorized', vi: 'Đã nhớ' },
        incorrectButton: { ja: 'まだ', en: 'Not Yet', vi: 'Chưa' },
        noSrsReviews: { ja: '今日の復習はありません！🎉', en: 'No reviews for today! 🎉', vi: 'Không có bài ôn tập cho hôm nay! 🎉' },
        languageLabel: { ja: '言語:', en: 'Language:', vi: 'Ngôn ngữ:' },
        changeModeButton: { ja: 'モード変更', en: 'Change Mode', vi: 'Đổi chế độ' },
        modeSelectTitle: { ja: '学習モードを選択', en: 'Select Learning Mode', vi: 'Chọn chế độ học' },
        modeSelectPrompt: { ja: '何を学びたいですか？', en: 'What do you want to learn?', vi: 'Bạn muốn học gì?' },
        modeVi: { ja: 'ベトナム語', en: 'Vietnamese', vi: 'Tiếng Việt' },
        modeViSub: { ja: '（日本語・英語話者向け）', en: '(for Japanese/English speakers)', vi: '(cho người nói tiếng Nhật/Anh)' },
        modeJa: { ja: '日本語', en: 'Japanese', vi: 'Tiếng Nhật' },
        modeJaSub: { ja: '（ベトナム語・英語話者向け）', en: '(for Vietnamese/English speakers)', vi: '(cho người nói tiếng Việt/Anh)' },
        modeEn: { ja: '英語', en: 'English', vi: 'English' },
        modeEnSub: { ja: '（ベトナム語・日本語話者向け）', en: '(for Vietnamese/Japanese speakers)', vi: '(cho người nói tiếng Việt/Nhật)' },
        modeAnki: { ja: 'Ankiデッキ', en: 'Anki Decks', vi: 'Bộ thẻ Anki' },
        modeAnkiSub: { ja: '（.apkgファイルを読み込んで学習）', en: '(Import & study .apkg files)', vi: '(Nhập và học tệp .apkg)' },
        ankiDeckLabel: { ja: 'デッキ:', en: 'Deck:', vi: 'Bộ thẻ:' },
        ankiImportButton: { ja: '📥 .apkg読み込み', en: '📥 Import .apkg', vi: '📥 Nhập .apkg' },
        ankiDeleteDeckButton: { ja: '🗑️ 削除', en: '🗑️ Delete', vi: '🗑️ Xóa' },
        ankiFront: { ja: '表面（日本語）', en: 'Front (Japanese)', vi: 'Mặt trước (Tiếng Nhật)' },
        ankiRuby: { ja: 'ふりがな', en: 'Furigana', vi: 'Furigana' },
        ankiBack: { ja: '裏面（訳）', en: 'Back (Translation)', vi: 'Mặt sau (Dịch)' },
        ankiExample: { ja: '例文', en: 'Examples', vi: 'Ví dụ' },
        ankiGrammar: { ja: '文法・解説', en: 'Grammar / Notes', vi: 'Ngữ pháp / Ghi chú' },
        ankiRomaji: { ja: 'ローマ字', en: 'Romaji', vi: 'Romaji' },
        ankiNoDeckSelected: { ja: 'デッキがありません', en: 'No decks imported', vi: 'Chưa có bộ thẻ nào' },
        ankiEmptyGuide: { ja: 'Ankiデッキ（.apkg）を読み込むと、ここでフラッシュカード・音声再生・SRS復習・クイズが使えます。', en: 'Import an Anki deck (.apkg) to study with flashcards, audio, SRS review, and quizzes.', vi: 'Nhập bộ thẻ Anki (.apkg) để học bằng flashcard, âm thanh, ôn tập SRS và trắc nghiệm.' },
        ankiLoading: { ja: '読み込み中...', en: 'Loading...', vi: 'Đang tải...' },
        ankiDownloading: { ja: 'デッキをダウンロードして読み込み中...', en: 'Downloading & importing deck...', vi: 'Đang tải và nhập bộ thẻ...' },
        ankiAlreadyImported: { ja: '保存済みのデッキ「{name}」を開きました！', en: 'Opened saved deck "{name}"!', vi: 'Đã mở bộ thẻ đã lưu "{name}"!' },
        ankiInvalidFile: { ja: '.apkgファイルを選択してください。', en: 'Please select an .apkg file.', vi: 'Vui lòng chọn tệp .apkg.' },
        ankiImportSuccess: { ja: '「{name}」（{count}枚）を読み込みました！', en: 'Imported "{name}" ({count} cards)!', vi: 'Đã nhập "{name}" ({count} thẻ)!' },
        ankiImportError: { ja: '読み込みに失敗しました: {error}', en: 'Import failed: {error}', vi: 'Nhập thất bại: {error}' },
        ankiConfirmDelete: { ja: 'デッキ「{name}」を削除してもよろしいですか？', en: 'Delete deck "{name}"?', vi: 'Xóa bộ thẻ "{name}"?' },
        ankiAudioPlay: { ja: '🔊 音声', en: '🔊 Audio', vi: '🔊 Âm thanh' },
        ankiAudioWord: { ja: '🔊 単語/フレーズ', en: '🔊 Main', vi: '🔊 Chính' },
        ankiAudioExample: { ja: '🔊 例文', en: '🔊 Example', vi: '🔊 Ví dụ' },
        displayToggleTitle: { ja: '表示切り替え', en: 'Display Toggles', vi: 'Chuyển đổi hiển thị' },
        translationSuffix: { ja: '訳', en: ' trans', vi: ' dịch' },
        exampleSuffix: { ja: '例文', en: ' ex', vi: ' ví dụ' },
        categoryFilterButton: { ja: 'カテゴリ', en: 'Category', vi: 'Danh mục' },
        uncategorized: { ja: '未分類', en: 'Uncategorized', vi: 'Chưa phân loại' },
        shuffle: { ja: 'ランダム表示', en: 'Shuffle', vi: 'Hiển thị ngẫu nhiên' },
        prevButton: { ja: '前へ', en: 'Prev', vi: 'Trước' },
        nextButton: { ja: '次へ', en: 'Next', vi: 'Sau' },
        closeButton: { ja: '閉じる', en: 'Close', vi: 'Đóng' },
        exitReviewButton: { ja: '復習を終了する', en: 'Finish Review', vi: 'Kết thúc' },
        similarWordButton: { ja: '類義語', en: 'Similar', vi: 'Từ tương tự' },
        synonymButton: { ja: '同義語', en: 'Synonyms', vi: 'Từ đồng nghĩa' },
        noWordsMessage: { ja: '表示する単語がありません。', en: 'No words to display.', vi: 'Không có từ nào để hiển thị.' },
        noSimilarWords: { ja: '類義語は見つかりませんでした。', en: 'No similar words found.', vi: 'Không tìm thấy từ tương tự.' },
        noSynonyms: { ja: '同義語は見つかりませんでした。', en: 'No synonyms found.', vi: 'Không tìm thấy từ đồng nghĩa.' },
        noTranslationForSearch: { ja: '検索の基準となる訳がありません。', en: 'No translation available for search criteria.', vi: 'Không có bản dịch để tìm kiếm.' },
        quizResultTitle: { ja: 'クイズ完了！', en: 'Quiz Complete!', vi: 'Trắc nghiệm hoàn tất!' },
        quizResultBody: { ja: '{total}問中, {score}問正解です！', en: 'You got {score} out of {total} correct!', vi: 'Bạn đã trả lời đúng {score} trên {total} câu!' },
        correctAnswerIs: { ja: '不正解... (正解: {answer})', en: 'Incorrect... (Correct: {answer})', vi: 'Sai... (Đáp án đúng: {answer})' },
        correct: { ja: '正解！🎉', en: 'Correct! 🎉', vi: 'Đúng! 🎉' },
        infoModalTitle: { ja: '使用上の注意', en: 'Usage Notes', vi: 'Lưu ý sử dụng' },
        infoButton: { ja: 'ℹ️ アプリについて', en: 'ℹ️ About this App', vi: 'ℹ️ Về ứng dụng này' },
        quizMinWordsAlert: { ja: '選択式クイズには、現在表示中の単語が4つ以上必要です。', en: 'At least 4 displayed words are required for the quiz.', vi: 'Cần ít nhất 4 từ đang hiển thị để làm trắc nghiệm.' },
        similarWordTitle: { ja: '「{word}」の類義語', en: 'Similar words for "{word}"', vi: 'Từ tương tự cho "{word}"' },
        synonymTitle: { ja: '「{word}」の同義語', en: 'Synonyms for "{word}"', vi: 'Từ đồng nghĩa cho "{word}"' },
        infoModalBody: {
            ja: `<ul><li><strong>データ保存:</strong> 単語リストや学習進捗は、お使いのブラウザ内(ローカルストレージ)に自動で保存されます。サーバーへのバックアップはありません。</li><li><strong>データ削除:</strong> ブラウザの履歴やデータを消去すると、このアプリのデータも一緒に削除されるのでご注意ください。</li><li><strong>共有不可:</strong> データは端末のブラウザごとに独立しています。他の端末やPCと学習状況を共有することはできません。</li></ul>`,
            en: `<ul><li><strong>Data Storage:</strong> Your word list and learning progress are automatically saved in your browser (Local Storage). There is no server backup.</li><li><strong>Data Deletion:</strong> Please be aware that clearing your browser's history or site data will also delete all data for this app.</li><li><strong>No Syncing:</strong> Data is stored independently on each device's browser. You cannot sync your progress across different devices or PCs.</li></ul>`,
            vi: `<ul><li><strong>Lưu trữ dữ liệu:</strong> Danh sách từ vựng và tiến độ học tập của bạn được tự động lưu trong trình duyệt của bạn (Local Storage). Không có sao lưu trên máy chủ.</li><li><strong>Xóa dữ liệu:</strong> Xin lưu ý rằng việc xóa lịch sử hoặc dữ liệu trang web của trình duyệt cũng sẽ xóa tất cả dữ liệu của ứng dụng này.</li><li><strong>Không đồng bộ:</strong> Dữ liệu được lưu trữ độc lập trên trình duyệt của mỗi thiết bị. Bạn không thể đồng bộ hóa tiến trình học tập của mình trên các thiết bị hoặc máy tính khác nhau.</li></ul>`
        }
    };

    // --- General Functions ---
    function t(key) {
        const dict = window.APP_I18N || {};
        if (dict[currentUiLang] && dict[currentUiLang][key] !== undefined) return dict[currentUiLang][key];
        if (uiStrings[key] && uiStrings[key][currentUiLang] !== undefined) return uiStrings[key][currentUiLang];
        if (dict.en && dict.en[key] !== undefined) return dict.en[key];
        if (uiStrings[key] && uiStrings[key].en !== undefined) return uiStrings[key].en;
        return '';
    }
    function populateLanguageSelectors() {
        const langs = window.APP_LANGUAGES || [
            { code: 'ja', label: '🇯🇵 日本語' },
            { code: 'en', label: '🇬🇧 English' },
            { code: 'vi', label: '🇻🇳 Tiếng Việt' }
        ];
        [langSelect, homeLangSelect].forEach(sel => {
            if (!sel) return;
            sel.innerHTML = langs.map(l => `<option value="${l.code}">${l.label}</option>`).join('');
        });
    }
    function normalizeUiLangCode(raw) {
        if (!raw) return null;
        const langs = (window.APP_LANGUAGES || []).map(l => l.code);
        const s = String(raw).trim();
        if (langs.includes(s)) return s;
        const lower = s.toLowerCase();
        if (lower.startsWith('zh-tw') || lower.startsWith('zh-hk') || lower.startsWith('zh-hant')) return 'zh-Hant';
        if (lower.startsWith('zh')) return 'zh-Hans';
        const short = lower.split(/[-_]/)[0];
        if (langs.includes(short)) return short;
        return null;
    }
    function detectInitialUiLanguage() {
        const params = new URLSearchParams(window.location.search);
        const fromUrl = normalizeUiLangCode(params.get('lang'));
        if (fromUrl) return fromUrl;
        const saved = normalizeUiLangCode(localStorage.getItem('uiLanguage'));
        if (saved) return saved;
        const fromBrowser = normalizeUiLangCode(navigator.language || '');
        if (fromBrowser) return fromBrowser;
        return 'en';
    }
    function escapeHtml(str) { if (!str) return ''; return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
    function saveData() { localStorage.setItem('vietnameseWordList', JSON.stringify(wordList)); localStorage.setItem('wordsDataVersion', WORDS_DATA_VERSION); localStorage.setItem('learningMode', learningMode); localStorage.setItem('uiLanguage', currentUiLang); }
    function shuffleArray(array) { const newArray = [...array]; for (let i = newArray.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[newArray[i], newArray[j]] = [newArray[j], newArray[i]]; } return newArray; }
    function speak(text, lang) { if (!window.speechSynthesis || !text) return; let textToSpeak = text; textToSpeak = textToSpeak.replace(/\s*[\{｛][^}｝]*[\}｝]/g, '').replace(/\s*[\[［][^\]］]*[\]］]/g, '').replace(/～/g, '').replace(/\/[^\/\s]+/g, ''); if (lang.startsWith('ja')) { textToSpeak = textToSpeak.replace(/(\p{sc=Han}+)\(([^)]+)\)/gu, '$2').replace(/\s*\((.*?)\)/g, '').replace(/\s*（(.*?)）/g, ''); } else { textToSpeak = textToSpeak.replace(/\s*\((.*?)\)/g, '').replace(/\s*（(.*?)）/g, ''); } window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(textToSpeak); utterance.lang = lang; utterance.rate = 0.9; window.speechSynthesis.speak(utterance); }
    function getLangConfig() { const langNames = { vi: { ja: 'ベトナム語', en: 'Vietnamese', vi: 'Tiếng Việt' }, ja: { ja: '日本語', en: 'Japanese', vi: 'Tiếng Nhật' }, en: { ja: '英語', en: 'English', vi: 'Tiếng Anh' } }; switch (learningMode) { case 'ja': return { main: { key: 'japanese', exKey: 'exampleJa', langCode: 'ja-JP', name: langNames.ja, prefix: '🇯🇵' }, trans1: { key: 'vietnamese', exKey: 'exampleVn', langCode: 'vi-VN', name: langNames.vi, prefix: '🇻🇳' }, trans2: { key: 'english', exKey: 'exampleEn', langCode: 'en-US', name: langNames.en, prefix: 'EN' } }; case 'en': return { main: { key: 'english', exKey: 'exampleEn', langCode: 'en-US', name: langNames.en, prefix: 'EN' }, trans1: { key: 'japanese', exKey: 'exampleJa', langCode: 'ja-JP', name: langNames.ja, prefix: '🇯🇵' }, trans2: { key: 'vietnamese', exKey: 'exampleVn', langCode: 'vi-VN', name: langNames.vi, prefix: '🇻🇳' } }; case 'vi': default: return { main: { key: 'vietnamese', exKey: 'exampleVn', langCode: 'vi-VN', name: langNames.vi, prefix: '🇻🇳' }, trans1: { key: 'japanese', exKey: 'exampleJa', langCode: 'ja-JP', name: langNames.ja, prefix: '🇯🇵' }, trans2: { key: 'english', exKey: 'exampleEn', langCode: 'en-US', name: langNames.en, prefix: 'EN' } }; } }
    function normalizeVietnamese(str) { if (!str) return ''; return str.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    function levenshteinDistance(s1, s2) { if (!s1 || !s2) return 999; const s1Lower = s1.toLowerCase(); const s2Lower = s2.toLowerCase(); const costs = []; for (let i = 0; i <= s1Lower.length; i++) { let lastValue = i; for (let j = 0; j <= s2Lower.length; j++) { if (i === 0) costs[j] = j; else { if (j > 0) { let newValue = costs[j - 1]; if (s1Lower.charAt(i - 1) !== s2Lower.charAt(j - 1)) newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1; costs[j - 1] = lastValue; lastValue = newValue; } } } if (i > 0) costs[s2Lower.length] = lastValue; } return costs[s2Lower.length]; }

    function isAnkiMode() { return learningMode === 'anki'; }
    function getActiveAnkiDeck() { return ankiDecks.find(d => d.id === activeAnkiDeckId) || null; }
    function getActiveCardList() {
        if (isAnkiMode()) {
            const deck = getActiveAnkiDeck();
            return deck ? deck.cards : [];
        }
        return wordList;
    }

    // --- Anki IndexedDB & Media Helpers ---
    function openAnkiDB() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(ANKI_DB_NAME, ANKI_DB_VERSION);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('decks')) {
                    db.createObjectStore('decks', { keyPath: 'id' });
                }
                if (!db.objectStoreNames.contains('media')) {
                    const mediaStore = db.createObjectStore('media', { keyPath: 'key' });
                    mediaStore.createIndex('deckId', 'deckId', { unique: false });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function loadAllAnkiDecks() {
        try {
            const db = await openAnkiDB();
            return await new Promise((resolve, reject) => {
                const tx = db.transaction('decks', 'readonly');
                const req = tx.objectStore('decks').getAll();
                req.onsuccess = () => {
                    const list = req.result || [];
                    list.sort((a, b) => (b.importedAt || 0) - (a.importedAt || 0));
                    resolve(list);
                };
                req.onerror = () => reject(req.error);
            });
        } catch (err) {
            console.error('Failed to load Anki decks from IndexedDB:', err);
            return [];
        }
    }

    async function saveAnkiDeckToDB(deck, mediaEntries) {
        const db = await openAnkiDB();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(mediaEntries ? ['decks', 'media'] : ['decks'], 'readwrite');
            tx.objectStore('decks').put(deck);
            if (mediaEntries && mediaEntries.length > 0) {
                const mediaStore = tx.objectStore('media');
                mediaEntries.forEach(entry => mediaStore.put(entry));
            }
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }

    async function deleteAnkiDeckFromDB(deckId) {
        const db = await openAnkiDB();
        await new Promise((resolve, reject) => {
            const tx = db.transaction(['decks', 'media'], 'readwrite');
            tx.objectStore('decks').delete(deckId);
            const mediaStore = tx.objectStore('media');
            const idx = mediaStore.index('deckId');
            const cursorReq = idx.openKeyCursor(IDBKeyRange.only(deckId));
            cursorReq.onsuccess = (e) => {
                const cursor = e.target.result;
                if (cursor) {
                    mediaStore.delete(cursor.primaryKey);
                    cursor.continue();
                }
            };
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
        for (const [key, url] of mediaBlobUrlCache.entries()) {
            if (key.startsWith(`${deckId}::`)) {
                URL.revokeObjectURL(url);
                mediaBlobUrlCache.delete(key);
            }
        }
    }

    async function getAnkiMediaUrl(deckId, filename) {
        const cacheKey = `${deckId}::${filename}`;
        if (mediaBlobUrlCache.has(cacheKey)) {
            return mediaBlobUrlCache.get(cacheKey);
        }
        const db = await openAnkiDB();
        const entry = await new Promise((resolve, reject) => {
            const tx = db.transaction('media', 'readonly');
            const req = tx.objectStore('media').get(cacheKey);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
        if (!entry || !entry.blob) return null;
        const url = URL.createObjectURL(entry.blob);
        mediaBlobUrlCache.set(cacheKey, url);
        return url;
    }

    function stopActiveAudio() {
        if (activeAudioPlayer) {
            try { activeAudioPlayer.pause(); activeAudioPlayer.currentTime = 0; } catch (e) {}
            activeAudioPlayer = null;
        }
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    }

    async function playAnkiAudio(deckId, filename, fallbackText, fallbackLang) {
        stopActiveAudio();
        if (deckId && filename) {
            try {
                const url = await getAnkiMediaUrl(deckId, filename);
                if (url) {
                    const audio = new Audio(url);
                    activeAudioPlayer = audio;
                    await audio.play();
                    return true;
                }
            } catch (err) {
                console.warn('Anki audio playback failed, falling back to TTS:', err);
            }
        }
        if (fallbackText) {
            speak(fallbackText, fallbackLang || 'ja-JP');
            return true;
        }
        return false;
    }

    function getSqlJs() {
        if (!sqlJsPromise) {
            if (typeof initSqlJs !== 'function') {
                return Promise.reject(new Error('sql.js library is not loaded.'));
            }
            sqlJsPromise = initSqlJs({ locateFile: (file) => `./lib/${file}` });
        }
        return sqlJsPromise;
    }

    function sanitizeAnkiHtml(rawHtml) {
        if (!rawHtml) return '';
        const cleaned = String(rawHtml).replace(/\[sound:[^\]]+\]/g, '');
        const template = document.createElement('template');
        template.innerHTML = cleaned;
        const allowedTags = new Set(['RUBY', 'RT', 'RP', 'BR', 'B', 'STRONG', 'I', 'EM', 'SPAN', 'DIV', 'P', 'UL', 'OL', 'LI', 'SMALL', 'HR', 'SUB', 'SUP']);
        const walk = (node) => {
            const children = Array.from(node.childNodes);
            for (const child of children) {
                if (child.nodeType === Node.ELEMENT_NODE) {
                    const tag = child.tagName.toUpperCase();
                    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT') {
                        child.remove();
                        continue;
                    }
                    walk(child);
                    if (!allowedTags.has(tag)) {
                        while (child.firstChild) {
                            node.insertBefore(child.firstChild, child);
                        }
                        child.remove();
                    } else {
                        for (const attr of Array.from(child.attributes)) {
                            if (attr.name !== 'class') {
                                child.removeAttribute(attr.name);
                            }
                        }
                    }
                }
            }
        };
        walk(template.content);
        return template.innerHTML.trim();
    }

    function extractPlainTextFromAnkiHtml(rawHtml, stripRubyReading) {
        if (!rawHtml) return '';
        const cleaned = String(rawHtml).replace(/\[sound:[^\]]+\]/g, '').replace(/<br\s*\/?>/gi, ' ');
        const div = document.createElement('div');
        div.innerHTML = cleaned;
        if (stripRubyReading) {
            div.querySelectorAll('rt, rp').forEach(el => el.remove());
        }
        return (div.textContent || '').replace(/\s+/g, ' ').trim();
    }

    function extractSoundFilenames(text) {
        if (!text) return [];
        const matches = [];
        const regex = /\[sound:([^\]]+)\]/g;
        let m;
        while ((m = regex.exec(text)) !== null) {
            const fname = m[1].trim();
            if (fname && !matches.includes(fname)) {
                matches.push(fname);
            }
        }
        return matches;
    }

    function getMimeTypeForFilename(filename) {
        const lower = (filename || '').toLowerCase();
        if (lower.endsWith('.mp3')) return 'audio/mpeg';
        if (lower.endsWith('.wav')) return 'audio/wav';
        if (lower.endsWith('.ogg')) return 'audio/ogg';
        if (lower.endsWith('.m4a')) return 'audio/mp4';
        if (lower.endsWith('.webm')) return 'audio/webm';
        return 'application/octet-stream';
    }

    async function parseApkgFile(file, options = {}) {
        if (typeof JSZip !== 'function') {
            throw new Error('JSZip library is not loaded.');
        }
        const zip = await JSZip.loadAsync(file);
        const dbEntry = zip.file('collection.anki21') || zip.file('collection.anki2');
        if (!dbEntry) {
            if (zip.file('collection.anki21b')) {
                throw new Error('最新圧縮形式(.anki21b)のデッキです。Ankiで「旧バージョン互換(.apkg)」として書き出してください。');
            }
            throw new Error('collection.anki2 / collection.anki21 が見つかりません。');
        }

        const SQL = await getSqlJs();
        const dbBytes = await dbEntry.async('uint8array');
        const db = new SQL.Database(dbBytes);

        let modelsObj = {};
        let decksObj = {};
        try {
            const colRes = db.exec('SELECT models, decks FROM col LIMIT 1');
            if (colRes.length > 0 && colRes[0].values.length > 0) {
                modelsObj = JSON.parse(colRes[0].values[0][0] || '{}');
                decksObj = JSON.parse(colRes[0].values[0][1] || '{}');
            }
        } catch (e) {
            console.warn('Failed to parse col metadata:', e);
        }

        // Resolve deck title
        let deckName = file.name.replace(/\.apkg$/i, '');
        const nonDefaultDecks = Object.values(decksObj).filter(d => d && d.name && d.name !== 'Default');
        if (nonDefaultDecks.length > 0) {
            nonDefaultDecks.sort((a, b) => (b.name || '').length - (a.name || '').length);
            deckName = nonDefaultDecks[0].name;
        }

        // Build note order from cards table if available
        const noteOrderMap = new Map();
        try {
            const cardRows = db.exec('SELECT nid, MIN(due) as min_due, MIN(id) as min_id FROM cards GROUP BY nid ORDER BY min_due ASC, min_id ASC');
            if (cardRows.length > 0) {
                cardRows[0].values.forEach((row, idx) => {
                    noteOrderMap.set(String(row[0]), idx);
                });
            }
        } catch (e) {}

        const notesRes = db.exec('SELECT id, mid, tags, flds FROM notes');
        db.close();

        if (notesRes.length === 0 || notesRes[0].values.length === 0) {
            throw new Error('カードデータが見つかりませんでした。');
        }

        // Parse media map
        let reverseMediaMap = new Map(); // filename -> zipEntryName
        const mediaEntry = zip.file('media');
        if (mediaEntry) {
            try {
                const mediaText = await mediaEntry.async('string');
                const mediaJson = JSON.parse(mediaText);
                Object.entries(mediaJson).forEach(([arcIdx, fname]) => {
                    if (fname) reverseMediaMap.set(fname, arcIdx);
                });
            } catch (e) {
                console.warn('Failed to parse media map:', e);
            }
        }

        const deckId = `anki_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const rawNotes = notesRes[0].values;
        rawNotes.sort((a, b) => {
            const oa = noteOrderMap.has(String(a[0])) ? noteOrderMap.get(String(a[0])) : Number(a[0]);
            const ob = noteOrderMap.has(String(b[0])) ? noteOrderMap.get(String(b[0])) : Number(b[0]);
            return oa - ob;
        });

        const usedMediaFilenames = new Set();
        const cards = [];
        let detectedDeckType = 'generic';

        rawNotes.forEach((row, idx) => {
            const noteId = String(row[0]);
            const modelId = String(row[1]);
            const tagsStr = String(row[2] || '').trim();
            const fldsStr = String(row[3] || '');
            const fldValues = fldsStr.split('\x1f');

            const model = modelsObj[modelId] || null;
            const fieldMap = {};
            const fieldMapLower = {};
            if (model && Array.isArray(model.flds)) {
                model.flds.forEach((f, i) => {
                    const val = fldValues[i] || '';
                    fieldMap[f.name] = val;
                    fieldMapLower[f.name.toLowerCase()] = val;
                });
            }
            const getField = (name) => fieldMap[name] ?? fieldMapLower[name.toLowerCase()] ?? '';

            // Collect all [sound:...] across fields
            const audioFiles = [];
            fldValues.forEach(v => {
                extractSoundFilenames(v).forEach(fn => {
                    if (!audioFiles.includes(fn)) audioFiles.push(fn);
                });
            });
            audioFiles.forEach(fn => usedMediaFilenames.add(fn));

            let frontRaw = '', backRaw = '', exJpRaw = '', exTargetRaw = '', grammarRaw = '', romajiRaw = '', sceneTitle = '';

            if (fieldMap['FrontJpRuby'] !== undefined || fieldMapLower['frontjpruby'] !== undefined) {
                // Slow Japanese Conversation Card (rokuga5)
                detectedDeckType = 'conversation';
                frontRaw = getField('FrontJpRuby');
                backRaw = getField('English') || getField('TargetMain') || getField('Translation') || fldValues[2] || '';
                grammarRaw = getField('GrammarHtml');
                romajiRaw = getField('Romaji');
                sceneTitle = extractPlainTextFromAnkiHtml(getField('SceneTitle'), false);
            } else if (fieldMap['FrontJpMain'] !== undefined || fieldMapLower['frontjpmain'] !== undefined) {
                // Slow Japanese Vocab / Phrase Card (rokuga3)
                detectedDeckType = (model && /vocab/i.test(model.name || '')) ? 'vocab' : 'phrase';
                frontRaw = getField('FrontJpMain');
                exJpRaw = getField('FrontJpExample');
                backRaw = getField('TargetMain') || getField('English') || fldValues[3] || '';
                exTargetRaw = getField('TargetExample');
                romajiRaw = getField('Romaji');
                sceneTitle = extractPlainTextFromAnkiHtml(getField('Category') || getField('SceneTitle'), false);
            } else {
                // Generic Anki Deck fallback
                const nonSoundFields = fldValues
                    .map(v => ({ raw: v, text: extractPlainTextFromAnkiHtml(v, false) }))
                    .filter(item => item.text.length > 0);
                frontRaw = nonSoundFields[0] ? nonSoundFields[0].raw : (fldValues[0] || '');
                backRaw = nonSoundFields[1] ? nonSoundFields[1].raw : (fldValues[1] || '');
                if (nonSoundFields.length > 2) {
                    grammarRaw = nonSoundFields.slice(2).map(x => x.raw).join('<br>');
                }
            }

            const frontHtml = sanitizeAnkiHtml(frontRaw);
            const frontPlain = extractPlainTextFromAnkiHtml(frontRaw, true);
            const backHtml = sanitizeAnkiHtml(backRaw);
            const backPlain = extractPlainTextFromAnkiHtml(backRaw, false);
            const exampleJpHtml = sanitizeAnkiHtml(exJpRaw);
            const exampleJpPlain = extractPlainTextFromAnkiHtml(exJpRaw, true);
            const exampleTargetHtml = sanitizeAnkiHtml(exTargetRaw);
            const exampleTargetPlain = extractPlainTextFromAnkiHtml(exTargetRaw, false);
            const grammarHtml = sanitizeAnkiHtml(grammarRaw);
            const romajiHtml = sanitizeAnkiHtml(romajiRaw);
            const romajiPlain = extractPlainTextFromAnkiHtml(romajiRaw, false);

            const categories = [];
            if (sceneTitle) {
                categories.push(sceneTitle);
            } else if (tagsStr) {
                const ignoredTags = new Set(['slow_japanese', 'leech', 'marked']);
                tagsStr.split(/\s+/).filter(Boolean).forEach(t => {
                    if (!ignoredTags.has(t.toLowerCase())) categories.push(t);
                });
            }

            if (frontPlain || backPlain || audioFiles.length > 0) {
                cards.push({
                    id: `${deckId}_c${idx}`,
                    noteId,
                    frontHtml,
                    frontPlain,
                    backHtml,
                    backPlain,
                    exampleJpHtml,
                    exampleJpPlain,
                    exampleTargetHtml,
                    exampleTargetPlain,
                    grammarHtml,
                    romajiHtml,
                    romajiPlain,
                    sceneTitle,
                    audioFiles,
                    category: categories,
                    srsLevel: 0,
                    nextReviewDate: new Date().toISOString()
                });
            }
        });

        // Extract only used audio blobs
        const mediaEntries = [];
        for (const fname of usedMediaFilenames) {
            const arcIdx = reverseMediaMap.get(fname);
            const entry = arcIdx !== undefined ? zip.file(arcIdx) : zip.file(fname);
            if (entry) {
                const buf = await entry.async('arraybuffer');
                const blob = new Blob([buf], { type: getMimeTypeForFilename(fname) });
                mediaEntries.push({
                    key: `${deckId}::${fname}`,
                    deckId,
                    filename: fname,
                    blob
                });
            }
        }

        const deck = {
            id: deckId,
            name: options.overrideName || deckName,
            sourceFileId: options.sourceFileId || null,
            deckType: detectedDeckType,
            importedAt: Date.now(),
            cardCount: cards.length,
            cards
        };

        return { deck, mediaEntries };
    }

    async function importAnkiFromUrlParams() {
        const params = new URLSearchParams(window.location.search);
        const ankiId = (params.get('ankiId') || '').trim();
        const ankiUrl = (params.get('ankiUrl') || '').trim();
        const ankiName = (params.get('ankiName') || '').trim();
        if (!ankiId && !ankiUrl) return false;

        learningMode = 'anki';
        saveData();
        initStudyScreen();

        // Check if already imported
        if (ankiId) {
            const existing = ankiDecks.find(d => d.sourceFileId === ankiId);
            if (existing) {
                activeAnkiDeckId = existing.id;
                localStorage.setItem('activeAnkiDeckId', activeAnkiDeckId);
                selectedCategories = [];
                renderAnkiDeckSelector();
                updateDisplayList();
                renderCategoryFilter();
                renderCard();
                showAnkiStatus(t('ankiAlreadyImported').replace('{name}', existing.name), false);
                try { history.replaceState(null, '', window.location.pathname); } catch (e) {}
                return true;
            }
        }

        const downloadUrl = ankiId
            ? `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(ankiId)}?alt=media&key=${GDRIVE_API_KEY}`
            : ankiUrl;

        ankiImportButton.disabled = true;
        showAnkiStatus(t('ankiDownloading'), false);

        try {
            const res = await fetch(downloadUrl);
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }
            const blob = await res.blob();
            blob.name = ankiName ? `${ankiName}.apkg` : 'deck.apkg';
            const { deck, mediaEntries } = await parseApkgFile(blob, {
                sourceFileId: ankiId || null,
                overrideName: ankiName || ''
            });
            await saveAnkiDeckToDB(deck, mediaEntries);
            ankiDecks.unshift(deck);
            activeAnkiDeckId = deck.id;
            localStorage.setItem('activeAnkiDeckId', activeAnkiDeckId);
            selectedCategories = [];
            renderAnkiDeckSelector();
            updateDisplayList();
            renderCategoryFilter();
            renderCard();
            showAnkiStatus(
                t('ankiImportSuccess')
                    .replace('{name}', deck.name)
                    .replace('{count}', deck.cards.length),
                false
            );
            try { history.replaceState(null, '', window.location.pathname); } catch (e) {}
        } catch (err) {
            console.error('Auto Anki import failed:', err);
            showAnkiStatus(t('ankiImportError').replace('{error}', err.message || String(err)), true);
        } finally {
            ankiImportButton.disabled = false;
        }
        return true;
    }

    function showAnkiStatus(message, isError) {
        if (!ankiStatusMessage) return;
        if (!message) {
            ankiStatusMessage.classList.add('hidden');
            ankiStatusMessage.textContent = '';
            return;
        }
        ankiStatusMessage.textContent = message;
        ankiStatusMessage.style.backgroundColor = isError ? '#f8d7da' : '#f0e6d6';
        ankiStatusMessage.style.color = isError ? '#842029' : '#5c3a1e';
        ankiStatusMessage.classList.remove('hidden');
    }

    function renderAnkiDeckSelector() {
        ankiDeckSelect.innerHTML = '';
        if (ankiDecks.length === 0) {
            const opt = document.createElement('option');
            opt.value = '';
            opt.textContent = t('ankiNoDeckSelected');
            ankiDeckSelect.appendChild(opt);
            ankiDeckSelect.disabled = true;
            ankiDeleteDeckButton.disabled = true;
            return;
        }
        ankiDeckSelect.disabled = false;
        ankiDeleteDeckButton.disabled = false;
        ankiDecks.forEach(deck => {
            const opt = document.createElement('option');
            opt.value = deck.id;
            opt.textContent = `${deck.name} (${deck.cards.length})`;
            if (deck.id === activeAnkiDeckId) opt.selected = true;
            ankiDeckSelect.appendChild(opt);
        });
    }

    async function handleAnkiFileImport(fileList) {
        const allFiles = Array.from(fileList || []);
        if (allFiles.length === 0) return;
        const files = allFiles.filter(f => /\.apkg$/i.test(f.name));
        if (files.length === 0) {
            showAnkiStatus(t('ankiInvalidFile'), true);
            ankiFileInput.value = '';
            return;
        }

        ankiImportButton.disabled = true;
        showAnkiStatus(t('ankiLoading'), false);

        let lastImported = null;
        try {
            for (const file of files) {
                const { deck, mediaEntries } = await parseApkgFile(file);
                await saveAnkiDeckToDB(deck, mediaEntries);
                ankiDecks.unshift(deck);
                lastImported = deck;
            }
            if (lastImported) {
                activeAnkiDeckId = lastImported.id;
                localStorage.setItem('activeAnkiDeckId', activeAnkiDeckId);
                selectedCategories = [];
                renderAnkiDeckSelector();
                updateDisplayList();
                renderCategoryFilter();
                renderCard();
                showAnkiStatus(
                    t('ankiImportSuccess')
                        .replace('{name}', lastImported.name)
                        .replace('{count}', lastImported.cards.length),
                    false
                );
            }
        } catch (err) {
            console.error('Anki import failed:', err);
            showAnkiStatus(t('ankiImportError').replace('{error}', err.message || String(err)), true);
        } finally {
            ankiImportButton.disabled = false;
            ankiFileInput.value = '';
        }
    }

    async function handleAnkiDeckDelete() {
        const deck = getActiveAnkiDeck();
        if (!deck) return;
        const ok = confirm(t('ankiConfirmDelete').replace('{name}', deck.name));
        if (!ok) return;

        stopActiveAudio();
        await deleteAnkiDeckFromDB(deck.id);
        ankiDecks = ankiDecks.filter(d => d.id !== deck.id);
        activeAnkiDeckId = ankiDecks.length > 0 ? ankiDecks[0].id : null;
        if (activeAnkiDeckId) {
            localStorage.setItem('activeAnkiDeckId', activeAnkiDeckId);
        } else {
            localStorage.removeItem('activeAnkiDeckId');
        }
        selectedCategories = [];
        showAnkiStatus('', false);
        renderAnkiDeckSelector();
        updateDisplayList();
        renderCategoryFilter();
        renderCard();
    }

    function buildAnkiAudioButtonsHtml(card, deckId) {
        if (!card.audioFiles || card.audioFiles.length === 0) {
            if (!card.frontPlain) return '';
            return `<div class="anki-audio-row"><button type="button" class="anki-audio-btn" data-tts-text="${escapeHtml(card.frontPlain)}" data-tts-lang="ja-JP">${t('ankiAudioPlay')}</button></div>`;
        }
        const btns = card.audioFiles.map((fname, idx) => {
            let label = t('ankiAudioPlay');
            if (card.audioFiles.length >= 2) {
                if (idx === 0) label = t('ankiAudioWord');
                else if (idx === 1) label = t('ankiAudioExample');
                else label = `${t('ankiAudioPlay')} ${idx + 1}`;
            }
            return `<button type="button" class="anki-audio-btn" data-deck-id="${escapeHtml(deckId)}" data-audio-file="${escapeHtml(fname)}" data-tts-text="${escapeHtml(idx === 1 ? (card.exampleJpPlain || card.frontPlain) : card.frontPlain)}" data-tts-lang="ja-JP">${label}</button>`;
        }).join('');
        return `<div class="anki-audio-row">${btns}</div>`;
    }

    // --- UI/Screen Management ---
    function setUiLanguage(lang) {
        currentUiLang = normalizeUiLangCode(lang) || 'en';
        if (langSelect) langSelect.value = currentUiLang;
        if (homeLangSelect) homeLangSelect.value = currentUiLang;
        document.documentElement.lang = currentUiLang;
        document.documentElement.dir = currentUiLang === 'ar' ? 'rtl' : 'ltr';
        document.querySelectorAll('[data-translate-key]').forEach(el => {
            const key = el.dataset.translateKey;
            const val = t(key);
            if (val) {
                el.textContent = val;
            }
        });
        infoButton.title = t('infoButton');
        document.querySelector('[data-translate-key-html="infoModalBody"]').innerHTML = t('infoModalBody');
        updateControlLabels();
        if (isAnkiMode()) {
            renderAnkiDeckSelector();
        }
        renderCategoryFilter();
        if (displayList.length === 0 || isAnkiMode()) {
            renderCard();
        }
    }
    function setLearningMode(mode) { stopActiveAudio(); learningMode = mode; selectedCategories = []; ankiAnswerRevealed = false; saveData(); initStudyScreen(); }
    function initStudyScreen() {
        const anki = isAnkiMode();
        ankiDeckPanel.classList.toggle('hidden', !anki);
        ankiDisplayToggles.classList.toggle('hidden', !anki);
        normalDisplayToggles.classList.toggle('hidden', anki);
        if (startQuizButton) startQuizButton.classList.toggle('hidden', anki);
        if (reviewStarter) reviewStarter.classList.toggle('single-col', anki);
        if (anki) {
            renderAnkiDeckSelector();
        }
        showStudyScreen();
        if (langSelect) langSelect.value = currentUiLang;
        if (homeLangSelect) homeLangSelect.value = currentUiLang;
        setUiLanguage(currentUiLang);
        updateDisplayList();
        renderCategoryFilter();
        renderCard();
    }
    function showStudyScreen() {
        stopActiveAudio();
        reviewQuestionEl.classList.remove('anki-review-question', 'hide-ruby');
        reviewAnswerEl.classList.remove('anki-review-answer', 'hide-ruby');
        modeSelectionContainer.classList.add('hidden');
        studyModeWrapper.classList.remove('hidden');
        reviewContainer.classList.add('hidden');
    }
    function showModeSelectionScreen() { stopActiveAudio(); modeSelectionContainer.classList.remove('hidden'); studyModeWrapper.classList.add('hidden'); setUiLanguage(currentUiLang); }
    function updateControlLabels() {
        if (isAnkiMode()) return;
        const config = getLangConfig();
        const uiKey = (currentUiLang === 'ja' || currentUiLang === 'vi') ? currentUiLang : 'en';
        const transSuffix = t('translationSuffix');
        const exSuffix = t('exampleSuffix');
        document.querySelector('[data-translate-key="mainLang"]').textContent = config.main.name[uiKey];
        document.querySelector('[data-translate-key="trans1"]').textContent = `${config.trans1.name[uiKey]}${transSuffix}`;
        document.querySelector('[data-translate-key="trans2"]').textContent = `${config.trans2.name[uiKey]}${transSuffix}`;
        document.querySelector('[data-translate-key="mainLangEx"]').textContent = `${config.main.name[uiKey]}${exSuffix}`;
        document.querySelector('[data-translate-key="trans1Ex"]').textContent = `${config.trans1.name[uiKey]}${exSuffix}`;
        document.querySelector('[data-translate-key="trans2Ex"]').textContent = `${config.trans2.name[uiKey]}${exSuffix}`;
    }

    // --- Data Management ---
    async function loadData() {
        const savedWordListRaw = localStorage.getItem('vietnameseWordList');
        const savedVersion = localStorage.getItem('wordsDataVersion');
        if (savedWordListRaw && savedVersion === WORDS_DATA_VERSION) {
            wordList = JSON.parse(savedWordListRaw);
        } else {
            try {
                const response = await fetch('./words.json');
                const freshList = await response.json();
                if (savedWordListRaw) {
                    try {
                        const oldList = JSON.parse(savedWordListRaw);
                        const progressMap = new Map();
                        oldList.forEach(w => {
                            if (w && (w.srsLevel || w.nextReviewDate)) {
                                progressMap.set(`${w.vietnamese || ''}|${w.japanese || ''}`, { srsLevel: w.srsLevel, nextReviewDate: w.nextReviewDate });
                            }
                        });
                        freshList.forEach(w => {
                            const saved = progressMap.get(`${w.vietnamese || ''}|${w.japanese || ''}`);
                            if (saved) {
                                w.srsLevel = saved.srsLevel;
                                w.nextReviewDate = saved.nextReviewDate;
                            }
                        });
                    } catch (e) {
                        console.warn('既存進捗のマージに失敗しました:', e);
                    }
                }
                wordList = freshList;
                localStorage.setItem('vietnameseWordList', JSON.stringify(wordList));
                localStorage.setItem('wordsDataVersion', WORDS_DATA_VERSION);
            } catch (error) {
                console.error("words.jsonの読み込みに失敗しました:", error);
                wordList = savedWordListRaw ? JSON.parse(savedWordListRaw) : [];
            }
        }
        ankiDecks = await loadAllAnkiDecks();
        const savedDeckId = localStorage.getItem('activeAnkiDeckId');
        if (savedDeckId && ankiDecks.some(d => d.id === savedDeckId)) {
            activeAnkiDeckId = savedDeckId;
        } else if (ankiDecks.length > 0) {
            activeAnkiDeckId = ankiDecks[0].id;
        }
        populateLanguageSelectors();
        currentUiLang = detectInitialUiLanguage();
        const importedFromUrl = await importAnkiFromUrlParams();
        if (importedFromUrl) return;
        const savedMode = localStorage.getItem('learningMode');
        if (savedMode === 'anki') {
            learningMode = 'anki';
            initStudyScreen();
        } else if (savedMode && wordList.length > 0) {
            learningMode = savedMode;
            initStudyScreen();
        } else {
            showModeSelectionScreen();
        }
    }
    
    // --- Main Study Mode Functions ---
    function updateDisplayList() {
        const sourceList = getActiveCardList();
        let filteredList = sourceList;
        if (selectedCategories.length > 0) {
            filteredList = sourceList.filter(word => {
                const isUncategorized = !word.category || word.category.length === 0;
                if (selectedCategories.includes('uncategorized')) {
                    return isUncategorized || word.category.some(cat => selectedCategories.includes(cat));
                }
                return !isUncategorized && word.category.some(cat => selectedCategories.includes(cat));
            });
        }
        displayList = shuffleCheckbox.checked ? shuffleArray(filteredList) : filteredList;
        currentIndex = 0;
        nextClickCount = 0;
        ankiAnswerRevealed = false;
    }

    function renderAnkiCard(displayStateOverride) {
        const activeDeck = getActiveAnkiDeck();
        if (!activeDeck) {
            cardContainer.innerHTML = `<div class="card anki-card"><div class="anki-empty-state"><p>${escapeHtml(t('ankiEmptyGuide'))}</p><button type="button" class="anki-empty-import-btn" id="anki-empty-import-btn">${escapeHtml(t('ankiImportButton'))}</button></div></div>`;
            cardCounter.textContent = '0 / 0';
            return;
        }
        if (!displayList || displayList.length === 0) {
            cardContainer.innerHTML = `<p style="text-align: center;">${escapeHtml(t('noWordsMessage'))}</p>`;
            cardCounter.textContent = '0 / 0';
            return;
        }
        if (currentIndex >= displayList.length) { currentIndex = 0; }
        if (currentIndex < 0) { currentIndex = displayList.length - 1; }
        const card = displayList[currentIndex];
        const ds = displayStateOverride || {
            front: ankiToggles.front.checked,
            ruby: ankiToggles.ruby.checked,
            back: ankiAnswerRevealed || ankiToggles.back.checked,
            example: ankiAnswerRevealed || ankiToggles.example.checked,
            grammar: ankiAnswerRevealed || ankiToggles.grammar.checked,
            romaji: ankiAnswerRevealed || ankiToggles.romaji.checked
        };
        const rubyClass = ds.ruby ? '' : ' hide-ruby';
        const sceneBadgeHtml = card.sceneTitle ? `<div class="anki-meta-row"><span class="anki-scene-badge">${escapeHtml(card.sceneTitle)}</span></div>` : '';
        const audioRowHtml = buildAnkiAudioButtonsHtml(card, activeDeck.id);
        const frontHtml = ds.front
            ? `<div class="anki-front-jp${rubyClass}">${card.frontHtml || escapeHtml(card.frontPlain)}</div>`
            : '<div style="min-height: 44px;"></div>';

        const hasAnswerContent = Boolean(card.backHtml || card.backPlain || card.exampleJpHtml || card.exampleTargetHtml || card.grammarHtml || card.romajiHtml || card.romajiPlain);
        const anyAnswerShown = ds.back || ds.example || ds.grammar || ds.romaji;
        const backHtml = (ds.back && (card.backHtml || card.backPlain))
            ? `<div class="anki-back-text">${card.backHtml || escapeHtml(card.backPlain)}</div>`
            : '';
        const exampleHtml = (ds.example && (card.exampleJpHtml || card.exampleTargetHtml))
            ? `<div class="anki-example-box${rubyClass}">${card.exampleJpHtml ? `<div class="anki-example-jp">${card.exampleJpHtml}</div>` : ''}${card.exampleTargetHtml ? `<div class="anki-example-target">${card.exampleTargetHtml}</div>` : ''}</div>`
            : '';
        const grammarHtml = (ds.grammar && card.grammarHtml)
            ? `<div class="anki-grammar-box${rubyClass}">${card.grammarHtml}</div>`
            : '';
        const romajiHtml = (ds.romaji && (card.romajiHtml || card.romajiPlain))
            ? `<div class="anki-romaji-box">${card.romajiHtml || escapeHtml(card.romajiPlain)}</div>`
            : '';

        const answerBlockHtml = (anyAnswerShown && (backHtml || exampleHtml || grammarHtml || romajiHtml))
            ? `<hr class="anki-answer-divider">${backHtml}${exampleHtml}${grammarHtml}${romajiHtml}`
            : '';

        const revealBtnHtml = hasAnswerContent
            ? `<div class="anki-reveal-wrap"><button type="button" id="anki-reveal-btn" class="anki-reveal-btn">${escapeHtml(ankiAnswerRevealed ? t('ankiHideAnswer') : t('ankiRevealAnswer'))}</button></div>`
            : '';

        cardContainer.innerHTML = `<div class="card anki-card">${sceneBadgeHtml}${audioRowHtml}${frontHtml}${answerBlockHtml}${revealBtnHtml}</div>`;
        cardCounter.textContent = `${currentIndex + 1} / ${displayList.length}`;
    }

    function renderCard(displayStateOverride) {
        if (isAnkiMode()) {
            renderAnkiCard(displayStateOverride);
            return;
        }
        if (!displayList || displayList.length === 0) { cardContainer.innerHTML = `<p style="text-align: center;">${t('noWordsMessage')}</p>`; cardCounter.textContent = '0 / 0'; return; } if (currentIndex >= displayList.length) { currentIndex = 0; } if (currentIndex < 0) { currentIndex = displayList.length - 1; } const wordData = displayList[currentIndex]; if (!wordData) { cardContainer.innerHTML = `<p style="text-align: center;">${t('noWordsMessage')}</p>`; cardCounter.textContent = '0 / 0'; return; } const config = getLangConfig(); const displayState = displayStateOverride || { main: toggles.lang1.checked, trans1: toggles.lang2.checked, trans2: toggles.lang3.checked, exMain: toggles.ex1.checked, exTrans1: toggles.ex2.checked, exTrans2: toggles.ex3.checked }; const mainHTML = displayState.main ? `<div class="word-main">${escapeHtml(wordData[config.main.key] || '')}<button class="sound-button" data-text="${escapeHtml(wordData[config.main.key] || '')}" data-lang="${config.main.langCode}">🔊</button></div>` : '<div style="min-height: 48px;"></div>'; const trans1HTML = displayState.trans1 ? `<div class="word-translation">${escapeHtml(wordData[config.trans1.key] || '')}<button class="sound-button" data-text="${escapeHtml(wordData[config.trans1.key] || '')}" data-lang="${config.trans1.langCode}">🔊</button></div>` : ''; const trans2HTML = displayState.trans2 ? `<div class="word-translation">${escapeHtml(wordData[config.trans2.key] || '')}<button class="sound-button" data-text="${escapeHtml(wordData[config.trans2.key] || '')}" data-lang="${config.trans2.langCode}">🔊</button></div>` : ''; const exMainHTML = displayState.exMain && wordData[config.main.exKey] ? `<div class="example">${config.main.prefix} ${escapeHtml(wordData[config.main.exKey])}<button class="sound-button" data-text="${escapeHtml(wordData[config.main.exKey])}" data-lang="${config.main.langCode}">🔊</button></div>` : ''; const exTrans1HTML = displayState.exTrans1 && wordData[config.trans1.exKey] ? `<div class="example">${config.trans1.prefix} ${escapeHtml(wordData[config.trans1.exKey])}<button class="sound-button" data-text="${escapeHtml(wordData[config.trans1.exKey])}" data-lang="${config.trans1.langCode}">🔊</button></div>` : ''; const exTrans2HTML = displayState.exTrans2 && wordData[config.trans2.exKey] ? `<div class="example">${config.trans2.prefix} ${escapeHtml(wordData[config.trans2.exKey])}<button class="sound-button" data-text="${escapeHtml(wordData[config.trans2.exKey])}" data-lang="${config.trans2.langCode}">🔊</button></div>` : ''; const cardHTML = ` <div class="card"> <div style="position: absolute; top: 15px; left: 15px; display: flex; gap: 10px;"> <button class="relation-button" id="similar-word-button" data-translate-key="similarWordButton"></button> <button class="relation-button" id="synonym-button" data-translate-key="synonymButton"></button> </div> ${mainHTML}${trans1HTML}${trans2HTML}${exMainHTML}${exTrans1HTML}${exTrans2HTML} </div>`; cardContainer.innerHTML = cardHTML; cardCounter.textContent = `${currentIndex + 1} / ${displayList.length}`; document.querySelector('[data-translate-key="similarWordButton"]').textContent = t('similarWordButton'); document.querySelector('[data-translate-key="synonymButton"]').textContent = t('synonymButton');
    }

    function renderCategoryFilter() {
        const sourceList = getActiveCardList();
        const allCategories = [...new Set(sourceList.flatMap(word => word.category || []))];
        allCategories.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
        const hasUncategorized = sourceList.some(word => !word.category || word.category.length === 0);
        let checkboxesHTML = '';
        if (hasUncategorized) { checkboxesHTML += `<div class="category-item"><label><input type="checkbox" value="uncategorized" ${selectedCategories.includes('uncategorized') ? 'checked' : ''}> ${t('uncategorized')}</label></div>`; }
        allCategories.forEach(category => { checkboxesHTML += `<div class="category-item"><label><input type="checkbox" value="${escapeHtml(category)}" ${selectedCategories.includes(category) ? 'checked' : ''}> ${escapeHtml(category)}</label></div>`; });
        categoryFilterList.innerHTML = checkboxesHTML;
    }

    function handleAnkiNextClick() {
        if (displayList.length === 0) return;
        const activeDeck = getActiveAnkiDeck();
        const card = displayList[currentIndex];
        if (!ankiAnswerRevealed) {
            ankiAnswerRevealed = true;
            renderAnkiCard();
            if (activeDeck && card) {
                const firstAudio = card.audioFiles && card.audioFiles[0];
                playAnkiAudio(activeDeck.id, firstAudio, card.frontPlain, 'ja-JP');
            }
            return;
        }
        stopActiveAudio();
        currentIndex = (currentIndex + 1) % displayList.length;
        ankiAnswerRevealed = false;
        nextClickCount = 0;
        renderAnkiCard();
    }

    function handleNextClick() {
        if (isAnkiMode()) {
            handleAnkiNextClick();
            return;
        }
        if (displayList.length === 0) return; const isMainWordHiddenInitially = !toggles.lang1.checked; switch (nextClickCount) { case 0: const config = getLangConfig(); const currentWord = displayList[currentIndex]; speak(currentWord[config.main.key], config.main.langCode); nextClickCount++; break; case 1: if (isMainWordHiddenInitially) { renderCard({ main: true, trans1: toggles.lang2.checked, trans2: toggles.lang3.checked, exMain: toggles.ex1.checked, exTrans1: toggles.ex2.checked, exTrans2: toggles.ex3.checked }); } else { renderCard({ main: true, trans1: true, trans2: true, exMain: true, exTrans1: true, exTrans2: true }); } nextClickCount++; break; case 2: if (isMainWordHiddenInitially) { renderCard({ main: true, trans1: true, trans2: true, exMain: true, exTrans1: true, exTrans2: true }); nextClickCount++; } else { currentIndex = (currentIndex + 1) % displayList.length; nextClickCount = 0; renderCard(); } break; default: currentIndex = (currentIndex + 1) % displayList.length; nextClickCount = 0; renderCard(); break; }
    }
    
    // --- Relation Functions ---
    function findSimilarWords() { if (displayList.length === 0) return; const currentWord = displayList[currentIndex]; const config = getLangConfig(); const primaryKey = config.main.key; const currentValue = currentWord[primaryKey]; if (!currentValue) { relationModalResults.innerHTML = `<p>${t('noTranslationForSearch')}</p>`; relationModal.classList.remove('hidden'); return; } const firstTerm = currentValue.split(/[.,;，、]/)[0].trim(); let results = []; if (primaryKey === "vietnamese") { const normalizedSearch = normalizeVietnamese(firstTerm); results = wordList.filter(word => { if (!word[primaryKey]) return false; const isOriginalWord = (word === currentWord); const isSimilarTone = normalizeVietnamese(word[primaryKey]) === normalizedSearch; return isOriginalWord || isSimilarTone; }); } else { const threshold = 2; results = wordList.filter(word => { if (!word[primaryKey]) return false; const isOriginalWord = (word === currentWord); const distance = levenshteinDistance(firstTerm.toLowerCase(), word[primaryKey].toLowerCase()); const isSimilarSpelling = (distance >= 0 && distance <= threshold); return isOriginalWord || isSimilarSpelling; }); } relationModalTitle.textContent = t('similarWordTitle').replace('{word}', firstTerm); let resultsHTML = ''; if (results.length > 0) { const uniqueResults = [...new Map(results.map(item => [item[primaryKey], item])).values()]; uniqueResults.forEach(word => { resultsHTML += ` <div class="result-item"> <strong>${escapeHtml(word[primaryKey])}</strong> <button class="sound-button" data-text="${escapeHtml(word[primaryKey])}" data-lang="${config.main.langCode}">🔊</button> <br>${escapeHtml(word[config.trans1.key] || '')} / ${escapeHtml(word[config.trans2.key] || '')} </div>`; }); } else { resultsHTML = `<p>${t('noSimilarWords')}</p>`; } relationModalResults.innerHTML = resultsHTML; relationModal.classList.remove('hidden'); }
    function findSynonyms() { if (displayList.length === 0) return; const currentWord = displayList[currentIndex]; const config = getLangConfig(); const sourceTerms = new Set(); const trans1Value = currentWord[config.trans1.key]; const trans2Value = currentWord[config.trans2.key]; if (trans1Value) { trans1Value.split(/[.,;，、]/).forEach(term => { const trimmed = term.trim(); if (trimmed) sourceTerms.add(trimmed); }); } if (trans2Value) { trans2Value.split(/[.,;，、]/).forEach(term => { const trimmed = term.trim(); if (trimmed) sourceTerms.add(trimmed); }); } if (sourceTerms.size === 0) { relationModalResults.innerHTML = `<p>${t('noTranslationForSearch')}</p>`; relationModal.classList.remove('hidden'); return; } const results = wordList.filter(word => { if (word === currentWord) return false; const targetTerms = new Set(); const targetTrans1 = word[config.trans1.key]; const targetTrans2 = word[config.trans2.key]; if (targetTrans1) { targetTrans1.split(/[.,;，、]/).forEach(term => { const trimmed = term.trim(); if (trimmed) targetTerms.add(trimmed); }); } if (targetTrans2) { targetTrans2.split(/[.,;，、]/).forEach(term => { const trimmed = term.trim(); if (trimmed) targetTerms.add(trimmed); }); } return [...sourceTerms].some(term => targetTerms.has(term)); }); relationModalTitle.textContent = t('synonymTitle').replace('{word}', currentWord[config.main.key] || ''); let resultsHTML = ''; if (results.length > 0) { results.forEach(word => { resultsHTML += ` <div class="result-item"> <strong>${escapeHtml(word[config.main.key] || '')}</strong> <button class="sound-button" data-text="${escapeHtml(word[config.main.key] || '')}" data-lang="${config.main.langCode}">🔊</button> <br>${escapeHtml(word[config.trans1.key] || '')} / ${escapeHtml(word[config.trans2.key] || '')} </div>`; }); } else { resultsHTML = `<p>${t('noSynonyms')}</p>`; } relationModalResults.innerHTML = resultsHTML; relationModal.classList.remove('hidden'); }

    // --- Review Mode (SRS & Quiz) ---
    function startAnkiSrsReview() {
        const activeDeck = getActiveAnkiDeck();
        if (!activeDeck || activeDeck.cards.length === 0) {
            alert(t('noWordsMessage'));
            return;
        }
        const now = new Date();
        let srsReviewList = activeDeck.cards.filter(c => new Date(c.nextReviewDate || 0) <= now);
        if (srsReviewList.length === 0) {
            alert(t('noSrsReviews'));
            return;
        }
        srsReviewList = shuffleArray(srsReviewList);
        let srsCurrentIndex = 0;

        studyModeWrapper.classList.add('hidden');
        reviewContainer.classList.remove('hidden');
        quizChoiceArea.classList.add('hidden');
        srsCardArea.classList.remove('hidden');
        reviewQuestionEl.classList.add('anki-review-question');
        reviewAnswerEl.classList.add('anki-review-answer');
        reviewQuestionEl.classList.toggle('hide-ruby', !ankiToggles.ruby.checked);
        reviewAnswerEl.classList.toggle('hide-ruby', !ankiToggles.ruby.checked);
        reviewTitleEl.textContent = `${t('srsReviewTitle')} (${activeDeck.name})`;
        showAnswerButton.textContent = t('showAnswer');

        function renderAnkiSrsCard() {
            stopActiveAudio();
            if (srsCurrentIndex >= srsReviewList.length) {
                reviewFeedbackEl.innerHTML = `<h3>${t('noSrsReviews')}</h3>`;
                srsCardArea.classList.add('hidden');
                reviewQuestionEl.innerHTML = '';
                reviewQuestionEl.style.fontSize = '';
                reviewCounterEl.textContent = '';
                return;
            }
            const card = srsReviewList[srsCurrentIndex];
            reviewCounterEl.textContent = `${srsCurrentIndex + 1} / ${srsReviewList.length}`;
            reviewQuestionEl.style.fontSize = '';
            reviewQuestionEl.innerHTML = `${card.frontHtml || escapeHtml(card.frontPlain)}<div class="anki-quiz-audio-wrap">${buildAnkiAudioButtonsHtml(card, activeDeck.id)}</div>`;

            const answerParts = [];
            if (card.backHtml || card.backPlain) {
                answerParts.push(`<div class="anki-back-text">${card.backHtml || escapeHtml(card.backPlain)}</div>`);
            }
            if (card.exampleJpHtml || card.exampleTargetHtml) {
                answerParts.push(`<div class="anki-example-box">${card.exampleJpHtml ? `<div class="anki-example-jp">${card.exampleJpHtml}</div>` : ''}${card.exampleTargetHtml ? `<div class="anki-example-target">${card.exampleTargetHtml}</div>` : ''}</div>`);
            }
            if (card.grammarHtml) {
                answerParts.push(`<div class="anki-grammar-box">${card.grammarHtml}</div>`);
            }
            if (card.romajiHtml || card.romajiPlain) {
                answerParts.push(`<div class="anki-romaji-box">${card.romajiHtml || escapeHtml(card.romajiPlain)}</div>`);
            }
            reviewAnswerEl.innerHTML = answerParts.join('');
            reviewAnswerEl.classList.add('hidden');
            showAnswerButton.classList.remove('hidden');
            srsFeedbackButtons.classList.add('hidden');
            reviewFeedbackEl.innerHTML = '';
        }

        async function handleAnkiSrsFeedback(isCorrect) {
            const card = srsReviewList[srsCurrentIndex];
            const nowDate = new Date();
            if (isCorrect) {
                card.srsLevel = (card.srsLevel || 0) + 1;
                const intervalDays = srsIntervals[Math.min(card.srsLevel - 1, srsIntervals.length - 1)];
                nowDate.setDate(nowDate.getDate() + intervalDays);
            } else {
                card.srsLevel = 1;
                nowDate.setDate(nowDate.getDate() + 1);
            }
            card.nextReviewDate = nowDate.toISOString();
            try {
                await saveAnkiDeckToDB(activeDeck);
            } catch (e) {
                console.warn('Failed to save Anki SRS progress:', e);
            }
            srsCurrentIndex++;
            renderAnkiSrsCard();
        }

        srsCorrectButton.onclick = () => handleAnkiSrsFeedback(true);
        srsIncorrectButton.onclick = () => handleAnkiSrsFeedback(false);
        showAnswerButton.onclick = () => {
            showAnswerButton.classList.add('hidden');
            reviewAnswerEl.classList.remove('hidden');
            srsFeedbackButtons.classList.remove('hidden');
            srsCorrectButton.textContent = t('correctButton');
            srsIncorrectButton.textContent = t('incorrectButton');
        };
        renderAnkiSrsCard();
    }

    function startAnkiQuiz() {
        const activeDeck = getActiveAnkiDeck();
        if (!activeDeck) {
            alert(t('quizMinWordsAlert'));
            showStudyScreen();
            return;
        }
        const validList = displayList.filter(c => (c.frontPlain || c.frontHtml) && c.backPlain);
        const uniqueAnswers = new Set(activeDeck.cards.map(c => c.backPlain).filter(Boolean));
        if (validList.length < 4 || uniqueAnswers.size < 4) {
            alert(t('quizMinWordsAlert'));
            showStudyScreen();
            return;
        }

        reviewQuestionEl.classList.add('anki-review-question');
        reviewQuestionEl.classList.toggle('hide-ruby', !ankiToggles.ruby.checked);
        const quizQuestions = shuffleArray([...validList]);
        let quizCurrentIndex = 0;
        let quizScore = 0;
        let questionsAnswered = 0;
        reviewFeedbackEl.innerHTML = '';

        function renderAnkiQuizQuestion() {
            stopActiveAudio();
            if (quizCurrentIndex >= quizQuestions.length) {
                showAnkiQuizResults();
                return;
            }
            reviewFeedbackEl.innerHTML = '';
            reviewChoicesEl.innerHTML = '';
            reviewCounterEl.textContent = `${quizCurrentIndex + 1} / ${quizQuestions.length}`;

            const currentQuestion = quizQuestions[quizCurrentIndex];
            const correctAnswer = currentQuestion.backPlain;

            reviewQuestionEl.style.fontSize = '';
            reviewQuestionEl.innerHTML = `${currentQuestion.frontHtml || escapeHtml(currentQuestion.frontPlain)}<div class="anki-quiz-audio-wrap">${buildAnkiAudioButtonsHtml(currentQuestion, activeDeck.id)}</div>`;

            const choices = new Set([correctAnswer]);
            const dummies = shuffleArray(activeDeck.cards.filter(c => c.backPlain && c.backPlain !== correctAnswer));
            for (const dummy of dummies) {
                if (choices.size < 4) {
                    choices.add(dummy.backPlain);
                } else {
                    break;
                }
            }

            const shuffledChoices = shuffleArray(Array.from(choices));
            shuffledChoices.forEach(choice => {
                const btn = document.createElement('button');
                btn.className = 'choice-button';
                btn.textContent = choice;
                if (choice === correctAnswer) {
                    btn.dataset.correct = 'true';
                }
                reviewChoicesEl.appendChild(btn);
            });
            adjustChoiceButtonFonts();
        }

        function checkAnkiQuizAnswer(event) {
            const btn = event.target.closest('.choice-button');
            if (!btn || btn.disabled) return;
            questionsAnswered++;
            const isCorrect = btn.dataset.correct === 'true';
            document.querySelectorAll('.choice-button').forEach(b => {
                b.disabled = true;
                if (b.dataset.correct === 'true') {
                    b.classList.add('correct');
                }
            });
            if (isCorrect) {
                quizScore++;
            } else {
                btn.classList.add('incorrect');
            }
            quizCurrentIndex++;
            quizTimerId = setTimeout(() => {
                quizTimerId = null;
                if (quizCurrentIndex < quizQuestions.length) {
                    renderAnkiQuizQuestion();
                } else {
                    showAnkiQuizResults();
                }
            }, 1000);
        }

        function showAnkiQuizResults() {
            stopActiveAudio();
            reviewQuestionEl.style.fontSize = '';
            reviewQuestionEl.textContent = t('quizResultTitle');
            reviewChoicesEl.innerHTML = '';
            reviewCounterEl.textContent = '';
            reviewFeedbackEl.innerHTML = `<h2>${t('quizResultBody').replace('{total}', questionsAnswered).replace('{score}', quizScore)}</h2>`;
        }

        reviewChoicesEl.onclick = checkAnkiQuizAnswer;
        renderAnkiQuizQuestion();
    }

    function startSrsReview() {
        if (quizTimerId) { clearTimeout(quizTimerId); quizTimerId = null; }
        if (isAnkiMode()) {
            startAnkiSrsReview();
            return;
        }
        reviewQuestionEl.classList.remove('anki-review-question', 'hide-ruby');
        reviewAnswerEl.classList.remove('anki-review-answer', 'hide-ruby');
        let srsReviewList = []; const now = new Date(); srsReviewList = wordList.filter(word => new Date(word.nextReviewDate) <= now); if (srsReviewList.length === 0) { alert(t('noSrsReviews')); return; } srsReviewList = shuffleArray(srsReviewList); let srsCurrentIndex = 0; studyModeWrapper.classList.add('hidden'); reviewContainer.classList.remove('hidden'); quizChoiceArea.classList.add('hidden'); srsCardArea.classList.remove('hidden'); reviewTitleEl.textContent = t('srsReviewTitle'); showAnswerButton.textContent = t('showAnswer'); function renderSrsCard() { if (srsCurrentIndex >= srsReviewList.length) { reviewFeedbackEl.innerHTML = `<h3>${t('noSrsReviews')}</h3>`; srsCardArea.classList.add('hidden'); reviewQuestionEl.innerHTML = ''; reviewQuestionEl.style.fontSize = ''; reviewCounterEl.textContent = ''; return; } const wordData = srsReviewList[srsCurrentIndex]; const config = getLangConfig(); reviewCounterEl.textContent = `${srsCurrentIndex + 1} / ${srsReviewList.length}`; reviewQuestionEl.textContent = wordData[config.main.key] || ''; adjustElementFontSize(reviewQuestionEl); const answerHTML = ` <div class="word-translation">${escapeHtml(wordData[config.trans1.key] || '')}<button class="sound-button" data-text="${escapeHtml(wordData[config.trans1.key] || '')}" data-lang="${config.trans1.langCode}">🔊</button></div> <div class="word-translation">${escapeHtml(wordData[config.trans2.key] || '')}<button class="sound-button" data-text="${escapeHtml(wordData[config.trans2.key] || '')}" data-lang="${config.trans2.langCode}">🔊</button></div> ${wordData[config.main.exKey] ? `<div class="example">${config.main.prefix} ${escapeHtml(wordData[config.main.exKey])}<button class="sound-button" data-text="${escapeHtml(wordData[config.main.exKey])}" data-lang="${config.main.langCode}">🔊</button></div>` : ''} ${wordData[config.trans1.exKey] ? `<div class="example">${config.trans1.prefix} ${escapeHtml(wordData[config.trans1.exKey])}<button class="sound-button" data-text="${escapeHtml(wordData[config.trans1.exKey])}" data-lang="${config.trans1.langCode}">🔊</button></div>` : ''} ${wordData[config.trans2.exKey] ? `<div class="example">${config.trans2.prefix} ${escapeHtml(wordData[config.trans2.exKey])}<button class="sound-button" data-text="${escapeHtml(wordData[config.trans2.exKey])}" data-lang="${config.trans2.langCode}">🔊</button></div>` : ''} `; reviewAnswerEl.innerHTML = answerHTML; reviewAnswerEl.classList.add('hidden'); showAnswerButton.classList.remove('hidden'); srsFeedbackButtons.classList.add('hidden'); reviewFeedbackEl.innerHTML = ''; } function handleSrsFeedback(isCorrect) { const word = srsReviewList[srsCurrentIndex]; const nowDate = new Date(); if (isCorrect) { word.srsLevel = (word.srsLevel || 0) + 1; const intervalDays = srsIntervals[Math.min(word.srsLevel - 1, srsIntervals.length - 1)]; nowDate.setDate(nowDate.getDate() + intervalDays); } else { word.srsLevel = 1; nowDate.setDate(nowDate.getDate() + 1); } word.nextReviewDate = nowDate.toISOString(); saveData(); srsCurrentIndex++; renderSrsCard(); } srsCorrectButton.onclick = () => handleSrsFeedback(true); srsIncorrectButton.onclick = () => handleSrsFeedback(false); showAnswerButton.onclick = () => { showAnswerButton.classList.add('hidden'); reviewAnswerEl.classList.remove('hidden'); srsFeedbackButtons.classList.remove('hidden'); srsCorrectButton.textContent = t('correctButton'); srsIncorrectButton.textContent = t('incorrectButton'); }; renderSrsCard();
    }
    function showQuizMode() {
        if (quizTimerId) { clearTimeout(quizTimerId); quizTimerId = null; }
        if (displayList.length < 4) { alert(t('quizMinWordsAlert')); return; }
        studyModeWrapper.classList.add('hidden');
        reviewContainer.classList.remove('hidden');
        srsCardArea.classList.add('hidden');
        quizChoiceArea.classList.remove('hidden');
        reviewTitleEl.textContent = t('quizTitle');
        if (isAnkiMode()) {
            startAnkiQuiz();
        } else {
            reviewQuestionEl.classList.remove('anki-review-question', 'hide-ruby');
            startQuiz();
        }
    }
    function startQuiz() {
        const config = getLangConfig();
        const questionLangKey = config.main.key;
        let answerLangKey;
        const uiLangShort = currentUiLang.substring(0, 2);
        if (config.trans1.langCode.startsWith(uiLangShort)) {
            answerLangKey = config.trans1.key;
        } else if (config.trans2.langCode.startsWith(uiLangShort)) {
            answerLangKey = config.trans2.key;
        } else {
            answerLangKey = config.trans1.key;
        }

        const validList = displayList.filter(w => w[questionLangKey] && w[answerLangKey]);
        if (validList.length < 4) {
            alert(t('quizMinWordsAlert'));
            showStudyScreen();
            return;
        }

        const shuffledList = shuffleArray([...validList]);
        // 5問の制限を解除し、表示中のリスト全体をクイズの対象にします
        const quizQuestions = shuffledList;
        let quizCurrentIndex = 0;
        let quizScore = 0;
        let questionsAnswered = 0;
        reviewFeedbackEl.innerHTML = '';

        function renderMultipleChoiceQuestion() {
            if (quizCurrentIndex >= quizQuestions.length) {
                showQuizResults();
                return;
            }
            reviewFeedbackEl.innerHTML = '';
            reviewChoicesEl.innerHTML = '';
            reviewCounterEl.textContent = `${quizCurrentIndex + 1} / ${quizQuestions.length}`;

            const currentQuestion = quizQuestions[quizCurrentIndex];
            const questionWord = currentQuestion[questionLangKey];
            const correctAnswer = currentQuestion[answerLangKey];

            reviewQuestionEl.textContent = questionWord;
            adjustElementFontSize(reviewQuestionEl);

            let choices = new Set([correctAnswer]);
            const dummies = shuffleArray(wordList.filter(w => w[answerLangKey] && w[answerLangKey] !== correctAnswer));
            for (const dummy of dummies) {
                if (choices.size < 4) {
                    choices.add(dummy[answerLangKey]);
                } else {
                    break;
                }
            }

            const shuffledChoices = shuffleArray(Array.from(choices));
            shuffledChoices.forEach(choice => {
                const btn = document.createElement('button');
                btn.className = 'choice-button';
                btn.textContent = choice;
                if (choice === correctAnswer) {
                    btn.dataset.correct = 'true';
                }
                reviewChoicesEl.appendChild(btn);
            });
            adjustChoiceButtonFonts();
        }

        function checkMultipleChoiceAnswer(event) {
            const btn = event.target.closest('.choice-button');
            if (!btn || btn.disabled) return;
            questionsAnswered++;
            const isCorrect = btn.dataset.correct === 'true';
            document.querySelectorAll('.choice-button').forEach(b => {
                b.disabled = true;
                if (b.dataset.correct === 'true') {
                    b.classList.add('correct'); // ボタンの色付けは残す
                }
            });
            if (isCorrect) {
                quizScore++;
            } else {
                btn.classList.add('incorrect'); // ボタンの色付けは残す
            }
            quizCurrentIndex++;
            quizTimerId = setTimeout(() => {
                quizTimerId = null;
                if (quizCurrentIndex < quizQuestions.length) {
                    renderMultipleChoiceQuestion();
                } else {
                    showQuizResults();
                }
            }, 1000);
        }

        function showQuizResults() {
            reviewQuestionEl.style.fontSize = '';
            reviewQuestionEl.textContent = t('quizResultTitle');
            reviewChoicesEl.innerHTML = '';
            reviewCounterEl.textContent = '';
            const total = questionsAnswered;
            reviewFeedbackEl.innerHTML = `<h2>${t('quizResultBody').replace('{total}', total).replace('{score}', quizScore)}</h2>`;
        }
        
        reviewChoicesEl.onclick = checkMultipleChoiceAnswer;
        renderMultipleChoiceQuestion();
    }
    
    // --- Event Listeners ---
    function setupEventListeners() {
        modeButtons.forEach(button => button.addEventListener('click', () => setLearningMode(button.dataset.mode)));
        changeModeButton.addEventListener('click', showModeSelectionScreen);
        toggleDisplayButton.addEventListener('click', () => displayTogglesContainer.classList.toggle('hidden'));
        infoButton.addEventListener('click', () => infoModal.classList.remove('hidden'));
        closeInfoModalButton.addEventListener('click', () => infoModal.classList.add('hidden'));
        infoModal.addEventListener('click', (e) => { if (e.target === infoModal) { infoModal.classList.add('hidden'); } });
        langSelect.addEventListener('change', (event) => { setUiLanguage(event.target.value); saveData(); });
        if (homeLangSelect) homeLangSelect.addEventListener('change', (event) => { setUiLanguage(event.target.value); saveData(); });
        prevCardButton.addEventListener('click', () => { if (displayList.length > 0) { stopActiveAudio(); currentIndex = (currentIndex - 1 + displayList.length) % displayList.length; ankiAnswerRevealed = false; nextClickCount = 0; renderCard(); } });
        nextCardButton.addEventListener('click', handleNextClick);
        categoryFilterButton.addEventListener('click', (e) => { e.stopPropagation(); categoryFilterList.classList.toggle('hidden'); });
        categoryFilterList.addEventListener('click', (e) => e.stopPropagation());
        categoryFilterList.addEventListener('change', () => { const checkedBoxes = categoryFilterList.querySelectorAll('input[type="checkbox"]:checked'); selectedCategories = Array.from(checkedBoxes).map(cb => cb.value); updateDisplayList(); renderCard(); });
        document.addEventListener('click', (e) => { if (!categoryFilterList.classList.contains('hidden') && !categoryFilterButton.contains(e.target)) { categoryFilterList.classList.add('hidden'); } });
        shuffleCheckbox.addEventListener('change', () => { updateDisplayList(); renderCard(); });
        Object.values(toggles).forEach(checkbox => checkbox.addEventListener('change', () => { nextClickCount = 0; renderCard(); }));
        Object.values(ankiToggles).forEach(checkbox => checkbox.addEventListener('change', () => { nextClickCount = 0; renderCard(); }));
        ankiImportButton.addEventListener('click', () => ankiFileInput.click());
        ankiFileInput.addEventListener('change', (e) => handleAnkiFileImport(e.target.files));
        ankiDeckSelect.addEventListener('change', (e) => {
            stopActiveAudio();
            activeAnkiDeckId = e.target.value || null;
            if (activeAnkiDeckId) localStorage.setItem('activeAnkiDeckId', activeAnkiDeckId);
            selectedCategories = [];
            showAnkiStatus('', false);
            updateDisplayList();
            renderCategoryFilter();
            renderCard();
        });
        ankiDeleteDeckButton.addEventListener('click', handleAnkiDeckDelete);
        ['dragenter', 'dragover'].forEach(evtName => {
            document.body.addEventListener(evtName, (e) => {
                if (!isAnkiMode()) return;
                e.preventDefault();
                ankiDeckPanel.classList.add('anki-drop-active');
            });
        });
        ['dragleave', 'drop'].forEach(evtName => {
            document.body.addEventListener(evtName, (e) => {
                if (!isAnkiMode()) return;
                e.preventDefault();
                ankiDeckPanel.classList.remove('anki-drop-active');
            });
        });
        document.body.addEventListener('drop', (e) => {
            if (!isAnkiMode()) return;
            if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                handleAnkiFileImport(e.dataTransfer.files);
            }
        });
        startSrsReviewButton.addEventListener('click', startSrsReview);
        startQuizButton.addEventListener('click', showQuizMode);
        exitReviewButton.addEventListener('click', () => { if (quizTimerId) { clearTimeout(quizTimerId); quizTimerId = null; } stopActiveAudio(); saveData(); showStudyScreen(); });
        reviewContainer.addEventListener('click', (e) => {
            const ankiAudioBtn = e.target.closest('.anki-audio-btn');
            if (ankiAudioBtn) {
                playAnkiAudio(ankiAudioBtn.dataset.deckId, ankiAudioBtn.dataset.audioFile, ankiAudioBtn.dataset.ttsText, ankiAudioBtn.dataset.ttsLang);
                return;
            }
            const soundBtn = e.target.closest('.sound-button');
            if (soundBtn) { speak(soundBtn.dataset.text, soundBtn.dataset.lang); }
        });
        cardContainer.addEventListener('click', (e) => {
            if (e.target.id === 'anki-empty-import-btn') {
                ankiFileInput.click();
                return;
            }
            if (e.target.id === 'anki-reveal-btn') {
                ankiAnswerRevealed = !ankiAnswerRevealed;
                renderAnkiCard();
                return;
            }
            const ankiAudioBtn = e.target.closest('.anki-audio-btn');
            if (ankiAudioBtn) {
                playAnkiAudio(ankiAudioBtn.dataset.deckId, ankiAudioBtn.dataset.audioFile, ankiAudioBtn.dataset.ttsText, ankiAudioBtn.dataset.ttsLang);
                return;
            }
            const soundBtn = e.target.closest('.sound-button');
            if (soundBtn) { speak(soundBtn.dataset.text, soundBtn.dataset.lang); return; }
            switch (e.target.id) { case 'similar-word-button': findSimilarWords(); break; case 'synonym-button': findSynonyms(); break; }
        });
        closeRelationModalButton.addEventListener('click', () => { relationModal.classList.add('hidden'); });
        relationModal.addEventListener('click', (e) => { const soundBtn = e.target.closest('.sound-button'); if (soundBtn) { speak(soundBtn.dataset.text, soundBtn.dataset.lang); } });
    }

    // --- Font Size Adjustment Functions ---
    function adjustElementFontSize(element) {
        element.style.fontSize = '';
        const style = window.getComputedStyle(element);
        let singleLineHeight = parseFloat(style.lineHeight);
        if (isNaN(singleLineHeight)) {
            singleLineHeight = parseFloat(style.fontSize) * 1.2;
        }
        let currentFontSize = parseFloat(style.fontSize);
        while ((element.scrollHeight > singleLineHeight || element.scrollWidth > element.clientWidth) && currentFontSize > 8) {
            currentFontSize -= 0.5;
            element.style.fontSize = `${currentFontSize}px`;
        }
    }

    function adjustChoiceButtonFonts() {
        const buttons = reviewChoicesEl.querySelectorAll('.choice-button');
        if (buttons.length === 0) return;

        buttons.forEach(btn => {
            btn.style.fontSize = '';
            const style = window.getComputedStyle(btn);
            const paddingV = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
            const initialFontSize = parseFloat(style.fontSize);
            let lineHeight = parseFloat(style.lineHeight);
            if (isNaN(lineHeight)) {
                lineHeight = initialFontSize * 1.25;
            }
            const maxTwoLineHeight = Math.ceil(lineHeight * 2 + paddingV + 2);
            let currentFontSize = initialFontSize;
            while (btn.scrollHeight > maxTwoLineHeight && currentFontSize > 10) {
                currentFontSize -= 0.5;
                btn.style.fontSize = `${currentFontSize}px`;
            }
        });
    }

    // --- Initial Load ---
    setupEventListeners();
    loadData();
});