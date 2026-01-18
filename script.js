class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.history = [];
        this.clear();
    }

    clear() {
        this.currentOperand = '';
        this.previousOperand = '';
        this.operation = undefined;
        this.updateDisplay();
    }

    delete() {
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        this.updateDisplay();
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '' && number === '.') {
            this.currentOperand = '0.';
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
        this.updateDisplay();
    }
    
    appendConstant(type) {
        if (type === 'π') {
            this.currentOperand = Math.PI;
            this.updateDisplay();
        }
    }

    computeScientific(action) {
        let current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        let result;
        let equationDisplay;
        const toRadians = (deg) => (deg * Math.PI) / 180;

        switch (action) {
            case 'sin': result = Math.sin(toRadians(current)); equationDisplay = `sin(${current})`; break;
            case 'cos': result = Math.cos(toRadians(current)); equationDisplay = `cos(${current})`; break;
            case 'tan': result = Math.tan(toRadians(current)); equationDisplay = `tan(${current})`; break;
            case '√':
                if (current < 0) { this.showError(); return; }
                result = Math.sqrt(current); equationDisplay = `√(${current})`; break;
            default: return;
        }

        const finalResult = this.roundResult(result);
        this.addToHistoryScientific(equationDisplay, finalResult);
        this.currentOperand = finalResult;
        this.operation = undefined;
        this.previousOperand = '';
        this.updateDisplay();
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') {
            if (this.previousOperand !== '') {
                this.operation = operation;
                this.updateDisplay();
            }
            return;
        }
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
        this.updateDisplay();
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;
        
        switch (this.operation) {
            case '+': computation = prev + current; break;
            case '-': computation = prev - current; break;
            case '×': computation = prev * current; break;
            case '÷':
                if (current === 0) { this.showError(); return; }
                computation = prev / current;
                break;
            default: return;
        }
        
        const result = this.roundResult(computation);
        this.addToHistory(prev, this.operation, current, result);
        this.currentOperand = result;
        this.operation = undefined;
        this.previousOperand = '';
        this.updateDisplay();
    }

    roundResult(number) { return Math.round(number * 100000000) / 100000000; }

    showError() {
        this.currentOperandElement.textContent = 'Error';
        this.currentOperandElement.classList.add('error');
        setTimeout(() => { this.clear(); this.currentOperandElement.classList.remove('error'); }, 1500);
    }
    
    getDisplayNumber(number) {
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        if (isNaN(integerDigits)) { integerDisplay = ''; } 
        else { integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 }); }
        if (decimalDigits != null) { return `${integerDisplay}.${decimalDigits}`; } 
        else { return integerDisplay; }
    }

    updateDisplay() {
        if (this.currentOperand === '') { this.currentOperandElement.textContent = '0'; } 
        else { this.currentOperandElement.textContent = this.getDisplayNumber(this.currentOperand); }
        if (this.operation != null) { this.previousOperandElement.textContent = `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`; } 
        else { this.previousOperandElement.textContent = ''; }
    }
    
    animateButton(button) {
        if (button) {
            button.classList.add('button-pressed');
            setTimeout(() => { button.classList.remove('button-pressed'); }, 200);
        }
    }

    // History Logic
    addToHistory(prev, op, current, result) { this.history.unshift({ equation: `${prev} ${op} ${current}`, result: result }); this.renderHistory(); }
    addToHistoryScientific(equation, result) { this.history.unshift({ equation: equation, result: result }); this.renderHistory(); }

    renderHistory() {
        const historyList = document.getElementById('history-list');
        historyList.innerHTML = '';
        if (this.history.length === 0) { historyList.innerHTML = '<div class="empty-history">No history yet</div>'; return; }
        this.history.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.classList.add('history-item');
            itemDiv.innerHTML = `<div class="history-equation">${item.equation}</div><div class="history-result">${item.result}</div>`;
            itemDiv.addEventListener('click', () => {
                this.currentOperand = item.result.toString();
                this.updateDisplay();
                toggleHistory();
            });
            historyList.appendChild(itemDiv);
        });
    }
    clearHistory() { this.history = []; this.renderHistory(); }
}

// INITIALIZATION
const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');
const calculator = new Calculator(previousOperandElement, currentOperandElement);
window.calculator = calculator;

// === UI CONTROLS & THEME LOGIC ===
const sciToggleBtn = document.getElementById('sci-toggle-btn');
const themeToggleBtn = document.getElementById('theme-toggle-btn'); // New Button
const calcWrapper = document.getElementById('calculator-wrapper');
const headerTitle = document.querySelector('.calc-header h3');

// 1. Scientific Mode
sciToggleBtn.addEventListener('click', () => {
    calcWrapper.classList.toggle('scientific');
    headerTitle.textContent = calcWrapper.classList.contains('scientific') ? 'Scientific' : 'Standard';
});

// 2. Theme Toggle Logic
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const icon = themeToggleBtn.querySelector('i');
    
    if (savedTheme === 'light') {
        document.body.setAttribute('data-theme', 'light');
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon'); // Change to Moon icon for light mode
    } else {
        document.body.removeAttribute('data-theme');
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    }
}

themeToggleBtn.addEventListener('click', () => {
    const isLight = document.body.getAttribute('data-theme') === 'light';
    const icon = themeToggleBtn.querySelector('i');
    
    if (isLight) {
        // Switch to Dark
        document.body.removeAttribute('data-theme');
        localStorage.setItem('theme', 'dark');
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
    } else {
        // Switch to Light
        document.body.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
});

// Initialize Theme on Load
initTheme();

// History Controls
const historyPanel = document.getElementById('history-panel');
const historyBtn = document.getElementById('history-btn');
const closeHistoryBtn = document.getElementById('close-history');
const clearHistoryBtn = document.getElementById('clear-history');

function toggleHistory() { historyPanel.classList.toggle('open'); }
if (historyBtn) historyBtn.addEventListener('click', toggleHistory);
if (closeHistoryBtn) closeHistoryBtn.addEventListener('click', toggleHistory);
if (clearHistoryBtn) clearHistoryBtn.addEventListener('click', () => calculator.clearHistory());

// Keyboard
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') { calculator.appendNumber(e.key); calculator.animateButton(Array.from(document.querySelectorAll('.number')).find(btn => btn.textContent === e.key)); }
    if (e.key === '.' || e.key === ',') { calculator.appendNumber('.'); calculator.animateButton(Array.from(document.querySelectorAll('.number')).find(btn => btn.textContent === '.')); }
    if (e.key === '+' || e.key === '-') { calculator.chooseOperation(e.key); calculator.animateButton(Array.from(document.querySelectorAll('.operator')).find(btn => btn.textContent === e.key)); }
    if (e.key === '*') { calculator.chooseOperation('×'); calculator.animateButton(Array.from(document.querySelectorAll('.operator')).find(btn => btn.textContent === '×')); }
    if (e.key === '/') { e.preventDefault(); calculator.chooseOperation('÷'); calculator.animateButton(Array.from(document.querySelectorAll('.operator')).find(btn => btn.textContent === '÷')); }
    if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); calculator.compute(); calculator.animateButton(document.querySelector('.equals')); }
    if (e.key === 'Backspace') { calculator.delete(); calculator.animateButton(document.querySelector('.delete')); }
    if (e.key === 'Escape' || e.key.toLowerCase() === 'c') { calculator.clear(); calculator.animateButton(document.querySelector('.clear')); }
});