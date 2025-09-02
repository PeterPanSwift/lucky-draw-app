// Global state
let participants = [];
let originalParticipants = [];
let winner = null;
let winners = [];
let removeWinner = true;
let filterDuplicates = false;
let nameField = '';
let isDrawing = false;
let originalCount = 0;

// DOM elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const removeWinnerCheckbox = document.getElementById('removeWinnerCheckbox');
const filterDuplicatesCheckbox = document.getElementById('filterDuplicatesCheckbox');
const nameFieldSelect = document.getElementById('nameFieldSelect');
const drawCountInput = document.getElementById('drawCountInput');
const loadingMessage = document.getElementById('loadingMessage');
const errorMessage = document.getElementById('errorMessage');
const participantsInfo = document.getElementById('participantsInfo');
const participantsText = document.getElementById('participantsText');
const drawButton = document.getElementById('drawButton');
const resetButton = document.getElementById('resetButton');
const drawingAnimation = document.getElementById('drawingAnimation');
const winnerDisplay = document.getElementById('winnerDisplay');
const winnerTitle = document.getElementById('winnerTitle');
const winnerInfo = document.getElementById('winnerInfo');
const winnersHistory = document.getElementById('winnersHistory');
const historyGrid = document.getElementById('historyGrid');

// Utility functions
function processParticipants(data, shouldFilter = filterDuplicates, field = nameField) {
    if (shouldFilter && field) {
        const processedData = _.uniqBy(data, field);
        console.log(`Processing with field ${field}:`, {
            before: data.length,
            after: processedData.length
        });
        return processedData;
    }
    return data;
}

function resetAllStates() {
    winner = null;
    winners = [];
    isDrawing = false;
    filterDuplicates = false;
    removeWinner = true;
    originalCount = 0;
    nameField = '';

    // Reset UI
    hideElement(errorMessage);
    hideElement(winnerDisplay);
    hideElement(winnersHistory);
    hideElement(participantsInfo);
    hideElement(resetButton);
    drawButton.disabled = true;
    drawButton.textContent = '開始抽獎';
    removeWinnerCheckbox.checked = true;
    filterDuplicatesCheckbox.checked = false;
    drawCountInput.value = 1;
    nameFieldSelect.innerHTML = '';
    hideElement(nameFieldSelect);
}

function showElement(element) {
    element.classList.remove('hidden');
}

function hideElement(element) {
    element.classList.add('hidden');
}

function updateParticipantsInfo() {
    if (participants.length > 0) {
        const duplicatesCount = getDuplicatesCount();
        let text = `尚未抽中: <span class="count">${participants.length}</span> 位參與者`;

        if (winners.length > 0) {
            text += ` / 已抽中: <span class="winners-count">${winners.length}</span> 位`;
        }

        if (filterDuplicates && duplicatesCount > 0) {
            text += ` <span class="duplicates-count">(已過濾 ${duplicatesCount} 個重複)</span>`;
        }

        participantsText.innerHTML = text;
        showElement(participantsInfo);
    } else {
        hideElement(participantsInfo);
    }
}

function getDuplicatesCount() {
    if (!filterDuplicates) return 0;

    const currentParticipants = removeWinner ?
        originalParticipants.filter(p => !winners.some(w => _.isEqual(w, p))) :
        originalParticipants;

    const uniqueCount = _.uniqBy(currentParticipants, nameField).length;
    return currentParticipants.length - uniqueCount;
}

function displayWinner(winnerData) {
    winnerInfo.innerHTML = '';

    if (Array.isArray(winnerData)) {
        // 多個中獎者
        winnerTitle.textContent = `🎉 恭喜 ${winnerData.length} 位中獎者！`;

        const winnersGrid = document.createElement('div');
        winnersGrid.className = 'winners-grid';

        winnerData.forEach((singleWinner, index) => {
            const winnerDiv = document.createElement('div');
            winnerDiv.className = 'single-winner';

            const title = document.createElement('h4');
            title.textContent = `第 ${index + 1} 位中獎者`;
            winnerDiv.appendChild(title);

            Object.entries(singleWinner).forEach(([key, value]) => {
                const p = document.createElement('p');
                p.innerHTML = `<span class="field-name">${key}:</span> ${value}`;
                winnerDiv.appendChild(p);
            });

            winnersGrid.appendChild(winnerDiv);
        });

        winnerInfo.appendChild(winnersGrid);
    } else {
        // 單個中獎者
        winnerTitle.textContent = '🎉 恭喜中獎！';
        Object.entries(winnerData).forEach(([key, value]) => {
            const p = document.createElement('p');
            p.innerHTML = `<span class="field-name">${key}:</span> ${value}`;
            winnerInfo.appendChild(p);
        });
    }

    showElement(winnerDisplay);
}

function updateWinnersHistory() {
    // 計算需要顯示的歷史記錄數量
    let historyWinners = [];

    if (Array.isArray(winner)) {
        // 當前是多個中獎者，排除當前這一輪的所有中獎者
        historyWinners = winners.slice(0, winners.length - winner.length);
    } else if (winner) {
        // 當前是單個中獎者，排除最後一個
        historyWinners = winners.slice(0, -1);
    } else {
        // 沒有當前中獎者，顯示所有歷史
        historyWinners = winners;
    }

    if (historyWinners.length > 0) {
        historyGrid.innerHTML = '';
        historyWinners.forEach((historyWinner, index) => {
            const div = document.createElement('div');
            div.className = 'history-item';

            Object.entries(historyWinner).forEach(([key, value]) => {
                const p = document.createElement('p');
                p.innerHTML = `<span class="field-name">${key}:</span> ${value}`;
                div.appendChild(p);
            });

            historyGrid.appendChild(div);
        });
        showElement(winnersHistory);
    } else {
        hideElement(winnersHistory);
    }
}

// File handling
function handleFileUpload(file) {
    resetAllStates();
    showElement(loadingMessage);

    if (file) {
        Papa.parse(file, {
            complete: (results) => {
                hideElement(loadingMessage);

                if (results.data && results.data.length > 0) {
                    const headers = Object.keys(results.data[0]);
                    if (headers.length > 0) {
                        nameField = headers[0];

                        // Populate select options
                        nameFieldSelect.innerHTML = '';
                        headers.forEach(field => {
                            const option = document.createElement('option');
                            option.value = field;
                            option.textContent = field;
                            nameFieldSelect.appendChild(option);
                        });
                    }

                    const cleanData = results.data.filter(row =>
                        Object.values(row).some(value => value && value.trim() !== '')
                    );

                    originalCount = cleanData.length;
                    const processedData = processParticipants(cleanData, false, headers[0]);
                    participants = processedData;
                    originalParticipants = cleanData;

                    drawButton.disabled = false;
                    updateParticipantsInfo();
                } else {
                    errorMessage.textContent = '檔案內容為空';
                    showElement(errorMessage);
                }
            },
            header: true,
            skipEmptyLines: true,
            error: (error) => {
                hideElement(loadingMessage);
                errorMessage.textContent = '檔案解析錯誤：' + error.message;
                showElement(errorMessage);
            }
        });
    }
}

// Drawing logic
async function drawWinner() {
    if (participants.length === 0) {
        errorMessage.textContent = '請先上傳參與者名單';
        showElement(errorMessage);
        return;
    }

    const drawCount = parseInt(drawCountInput.value) || 1;
    const maxDrawCount = Math.min(drawCount, participants.length);

    if (maxDrawCount !== drawCount) {
        errorMessage.textContent = `參與者人數不足，最多只能抽 ${participants.length} 人`;
        showElement(errorMessage);
        setTimeout(() => hideElement(errorMessage), 3000);
    }

    isDrawing = true;
    drawButton.disabled = true;
    drawButton.textContent = '抽獎中...';
    hideElement(winnerDisplay);
    hideElement(errorMessage);
    showElement(drawingAnimation);

    await new Promise(resolve => setTimeout(resolve, 1500));

    const currentWinners = [];
    const availableParticipants = [...participants];

    for (let i = 0; i < maxDrawCount; i++) {
        const randomIndex = Math.floor(Math.random() * availableParticipants.length);
        const newWinner = availableParticipants[randomIndex];
        currentWinners.push(newWinner);
        winners.push(newWinner);

        // 從可用參與者中移除（避免重複抽中）
        availableParticipants.splice(randomIndex, 1);
    }

    if (removeWinner) {
        // 從參與者名單中移除所有中獎者
        participants = participants.filter(p =>
            !currentWinners.some(w => _.isEqual(w, p))
        );
    }

    hideElement(drawingAnimation);

    if (currentWinners.length === 1) {
        winner = currentWinners[0];
        displayWinner(currentWinners[0]);
    } else {
        winner = currentWinners;
        displayWinner(currentWinners);
    }

    updateWinnersHistory();
    updateParticipantsInfo();

    isDrawing = false;
    drawButton.disabled = participants.length === 0;
    drawButton.textContent = '開始抽獎';
    showElement(resetButton);
}

function resetDraw() {
    const processedData = processParticipants(originalParticipants);
    participants = processedData;
    winner = null;
    winners = [];

    hideElement(errorMessage);
    hideElement(winnerDisplay);
    hideElement(winnersHistory);
    hideElement(resetButton);

    drawButton.disabled = false;
    updateParticipantsInfo();
}

function handleFilterChange(checked) {
    filterDuplicates = checked;

    if (checked) {
        showElement(nameFieldSelect);
    } else {
        hideElement(nameFieldSelect);
    }

    const remainingParticipants = removeWinner ?
        originalParticipants.filter(p => !winners.some(w => _.isEqual(w, p))) :
        originalParticipants;

    const processedData = checked ?
        _.uniqBy(remainingParticipants, nameField) :
        remainingParticipants;

    participants = processedData;
    updateParticipantsInfo();
}

function handleNameFieldChange(newField) {
    nameField = newField;

    if (filterDuplicates) {
        const remainingParticipants = removeWinner ?
            originalParticipants.filter(p => !winners.some(w => _.isEqual(w, p))) :
            originalParticipants;

        const processedData = _.uniqBy(remainingParticipants, newField);
        participants = processedData;
        updateParticipantsInfo();
    }
}

// Event listeners
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        if (file.type === "text/csv" || file.name.endsWith('.csv')) {
            handleFileUpload(file);
        } else {
            errorMessage.textContent = '請上傳 CSV 檔案';
            showElement(errorMessage);
        }
    }
});

removeWinnerCheckbox.addEventListener('change', (e) => {
    removeWinner = e.target.checked;
});

filterDuplicatesCheckbox.addEventListener('change', (e) => {
    handleFilterChange(e.target.checked);
});

nameFieldSelect.addEventListener('change', (e) => {
    handleNameFieldChange(e.target.value);
});

drawCountInput.addEventListener('input', (e) => {
    let value = parseInt(e.target.value);
    if (isNaN(value) || value < 1) {
        e.target.value = 1;
    } else if (value > 100) {
        e.target.value = 100;
    }
});

drawButton.addEventListener('click', drawWinner);
resetButton.addEventListener('click', resetDraw);

// Drag and drop functionality
uploadArea.addEventListener('dragenter', (e) => {
    e.preventDefault();
    e.stopPropagation();
    uploadArea.classList.add('dragging');
});

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
});

uploadArea.addEventListener('dragleave', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (uploadArea.contains(e.relatedTarget)) return;
    uploadArea.classList.remove('dragging');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    uploadArea.classList.remove('dragging');

    const files = e.dataTransfer.files;
    if (files.length) {
        const file = files[0];
        if (file.type === "text/csv" || file.name.endsWith('.csv')) {
            handleFileUpload(file);
        } else {
            errorMessage.textContent = '請上傳 CSV 檔案';
            showElement(errorMessage);
        }
    }
});

// Initialize
resetAllStates();