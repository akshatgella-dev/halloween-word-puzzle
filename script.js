class HalloweenWordPuzzle {
    constructor() {
        this.score = 50;
        this.currentWord = '';
        this.currentHint = '';
        this.guessedLetters = [];
        this.currentSlotIndex = 0;
        
        this.words = {
            easy: [
                { word: 'GHOST', hint: 'A spooky spirit that says "BOO!"' },
                { word: 'BAT', hint: 'Flying mammal that hangs upside down' },
                { word: 'CAT', hint: 'Black feline, witch\'s companion' },
                { word: 'MASK', hint: 'Worn to hide your face on Halloween' },
                { word: 'CANDY', hint: 'Sweet treats collected on Halloween' }
            ],
            medium: [
                { word: 'PUMPKIN', hint: 'Orange vegetable carved for Jack-o\'-lanterns' },
                { word: 'SPIDER', hint: 'Eight-legged creepy crawler' },
                { word: 'ZOMBIE', hint: 'Undead creature that craves brains' },
                { word: 'WITCH', hint: 'Magical person who rides a broomstick' },
                { word: 'SKELETON', hint: 'All bones, no flesh' },
                { word: 'VAMPIRE', hint: 'Blood-sucking creature of the night' }
            ],
            difficult: [
                { word: 'FRANKENSTEIN', hint: 'Famous monster created by a scientist' },
                { word: 'WEREWOLF', hint: 'Human that transforms during full moon' },
                { word: 'GRAVEYARD', hint: 'Spooky place where the dead rest' },
                { word: 'CAULDRON', hint: 'Large pot used for brewing potions' },
                { word: 'HAUNTED', hint: 'Occupied by ghosts or spirits' },
                { word: 'NIGHTMARE', hint: 'Scary dream that wakes you up' }
            ]
        };
        
        this.initializeGame();
        this.setupEventListeners();
    }
    
    initializeGame() {
        this.updateScore();
        this.selectNewWord();
    }
    
    setupEventListeners() {
        const newWordBtn = document.getElementById('new-word-btn');
        const hintBtn = document.getElementById('hint-btn');
        const difficultySelect = document.getElementById('difficulty-select');
        
        newWordBtn.addEventListener('click', () => this.selectNewWord());
        hintBtn.addEventListener('click', () => this.showHint());
        difficultySelect.addEventListener('change', () => this.selectNewWord());
        
        // Global keyboard listener for typing into slots
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Add click listeners to letter slots for cursor movement
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('letter-slot') && !e.target.classList.contains('filled')) {
                const index = parseInt(e.target.dataset.index);
                this.currentSlotIndex = index;
                const input = e.target.querySelector('.slot-input');
                if (input) {
                    input.focus();
                }
            }
        });
    }
    
    selectNewWord() {
        const difficulty = document.getElementById('difficulty-select').value;
        const wordList = this.words[difficulty];
        const randomIndex = Math.floor(Math.random() * wordList.length);
        const selectedWord = wordList[randomIndex];
        
        this.currentWord = selectedWord.word;
        this.currentHint = selectedWord.hint;
        this.guessedLetters = new Array(this.currentWord.length).fill('');
        
        // Pre-fill some letters based on difficulty
        this.prefilLetters();
        
        this.currentSlotIndex = this.findNextEmptySlot();
        
        this.displayWord();
        this.clearMessage();
        this.clearHint();
    }
    
    prefilLetters() {
        const difficulty = document.getElementById('difficulty-select').value;
        let fillPercentage;
        
        // Determine how many letters to pre-fill based on difficulty
        switch(difficulty) {
            case 'easy':
                fillPercentage = 0.6; // Fill 60% of letters
                break;
            case 'medium':
                fillPercentage = 0.4; // Fill 40% of letters
                break;
            case 'difficult':
                fillPercentage = 0.25; // Fill 25% of letters
                break;
        }
        
        const numLettersToFill = Math.floor(this.currentWord.length * fillPercentage);
        const positions = [];
        
        // Create array of all positions
        for (let i = 0; i < this.currentWord.length; i++) {
            positions.push(i);
        }
        
        // Shuffle positions array
        for (let i = positions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [positions[i], positions[j]] = [positions[j], positions[i]];
        }
        
        // Track which positions are pre-filled
        this.prefilledPositions = [];
        
        // Fill random positions with correct letters
        for (let i = 0; i < numLettersToFill; i++) {
            const position = positions[i];
            this.guessedLetters[position] = this.currentWord[position];
            this.prefilledPositions.push(position);
        }
        
        // Always show first letter for very difficult words
        if (difficulty === 'difficult' && this.currentWord.length > 8) {
            this.guessedLetters[0] = this.currentWord[0];
            if (!this.prefilledPositions.includes(0)) {
                this.prefilledPositions.push(0);
            }
        }
    }
    
    displayWord() {
        const wordDisplay = document.getElementById('word-display');
        wordDisplay.innerHTML = '';
        
        for (let i = 0; i < this.currentWord.length; i++) {
            const letterSlot = document.createElement('div');
            letterSlot.className = 'letter-slot';
            letterSlot.dataset.index = i;
            
            if (this.guessedLetters[i]) {
                letterSlot.textContent = this.guessedLetters[i];
                letterSlot.classList.add('filled');
                
                // Add different styling for pre-filled vs user-filled letters
                if (this.isPrefilledLetter(i)) {
                    letterSlot.classList.add('prefilled');
                } else {
                    letterSlot.classList.add('user-filled');
                }
            } else {
                // Create input field for empty slots
                const input = document.createElement('input');
                input.type = 'text';
                input.maxLength = 1;
                input.className = 'slot-input';
                input.dataset.index = i;
                
                input.addEventListener('input', (e) => this.handleSlotInput(e, i));
                input.addEventListener('focus', () => {
                    this.currentSlotIndex = i;
                    this.updateActiveSlot(-1, i);
                });
                input.addEventListener('keydown', (e) => this.handleSlotKeydown(e, i));
                
                letterSlot.appendChild(input);
            }
            
            if (i === this.currentSlotIndex && !this.guessedLetters[i]) {
                letterSlot.classList.add('active');
                // Focus the input in the active slot
                setTimeout(() => {
                    const input = letterSlot.querySelector('.slot-input');
                    if (input) input.focus();
                }, 10);
            }
            
            wordDisplay.appendChild(letterSlot);
        }
    }
    
    isPrefilledLetter(index) {
        // This will be used to track which letters were pre-filled
        return this.prefilledPositions && this.prefilledPositions.includes(index);
    }
    
    moveToSlot(index) {
        if (index >= 0 && index < this.currentWord.length && !this.guessedLetters[index]) {
            const oldIndex = this.currentSlotIndex;
            this.currentSlotIndex = index;
            
            // Only update display if we're actually moving to a different slot
            if (oldIndex !== index) {
                this.updateActiveSlot(oldIndex, index);
            }
        }
    }
    
    updateActiveSlot(oldIndex, newIndex) {
        const slots = document.querySelectorAll('.letter-slot');
        
        // Remove active class from old slot
        if (oldIndex >= 0 && slots[oldIndex]) {
            slots[oldIndex].classList.remove('active');
        }
        
        // Add active class to new slot and focus its input
        if (newIndex >= 0 && slots[newIndex] && !this.guessedLetters[newIndex]) {
            slots[newIndex].classList.add('active');
            const input = slots[newIndex].querySelector('.slot-input');
            if (input) {
                setTimeout(() => input.focus(), 10);
            }
        }
    }
    
    findNextEmptySlot() {
        for (let i = 0; i < this.currentWord.length; i++) {
            if (!this.guessedLetters[i]) {
                return i;
            }
        }
        return -1;
    }
    
    countEmptySlots() {
        let count = 0;
        for (let i = 0; i < this.currentWord.length; i++) {
            if (!this.guessedLetters[i]) {
                count++;
            }
        }
        return count;
    }
    
    handleSlotInput(event, slotIndex) {
        const letter = event.target.value.toUpperCase();
        
        if (!/[A-Z]/.test(letter)) {
            event.target.value = '';
            return;
        }
        
        event.target.value = letter;
        
        // Update current slot index to match where user is typing
        this.currentSlotIndex = slotIndex;
        
        this.checkLetter(letter, slotIndex);
    }
    
    handleSlotKeydown(event, slotIndex) {
        // Handle navigation keys
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            this.moveToPreviousSlot();
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            this.moveToNextSlot();
        } else if (event.key === 'Backspace' && event.target.value === '') {
            event.preventDefault();
            this.moveToPreviousSlot();
        }
    }
    
    handleKeyPress(event) {
        // Only handle letter keys when no input is focused
        if (document.activeElement.tagName === 'INPUT') return;
        
        const letter = event.key.toUpperCase();
        if (/[A-Z]/.test(letter)) {
            const activeSlot = document.querySelector('.letter-slot.active .slot-input');
            if (activeSlot) {
                activeSlot.value = letter;
                this.checkLetter(letter, this.currentSlotIndex);
            }
        }
    }
    
    checkLetter(letter, slotIndex) {
        // Check if the letter belongs to the current position
        if (this.currentWord[slotIndex] === letter) {
            // Correct letter
            this.guessedLetters[slotIndex] = letter;
            this.score += 25;
            this.showMessage(`Correct! +25 points`, 'success');
            
            // Update display to show the correct letter
            this.displayWord();
            
            // Move to next empty slot
            this.moveToNextSlot();
            
            // Check if word is complete
            if (this.countEmptySlots() === 0) {
                this.showMessage(`🎉 Word completed! Bonus +50 points!`, 'success');
                this.score += 50;
                setTimeout(() => this.selectNewWord(), 2000);
            }
        } else {
            // Wrong letter - keep cursor in same slot
            this.score -= 5;
            this.showMessage(`Wrong letter! -5 points`, 'error');
            
            // Clear the input and add shake animation, but keep focus
            const slots = document.querySelectorAll('.letter-slot');
            if (slots[slotIndex]) {
                const input = slots[slotIndex].querySelector('.slot-input');
                if (input) {
                    input.value = '';
                    // Keep focus on the same input
                    setTimeout(() => input.focus(), 10);
                }
                
                slots[slotIndex].classList.add('wrong');
                setTimeout(() => {
                    slots[slotIndex].classList.remove('wrong');
                }, 500);
            }
        }
        
        this.updateScore();
        
        // Check for game over
        if (this.score <= 0) {
            this.showMessage('Game Over! Starting new game...', 'error');
            setTimeout(() => {
                this.score = 50;
                this.updateScore();
                this.selectNewWord();
            }, 2000);
        }
    }
    
    moveToNextSlot() {
        const nextSlot = this.findNextEmptySlot();
        if (nextSlot !== -1) {
            this.moveToSlot(nextSlot);
        }
    }
    
    moveToPreviousSlot() {
        for (let i = this.currentSlotIndex - 1; i >= 0; i--) {
            if (!this.guessedLetters[i]) {
                this.moveToSlot(i);
                return;
            }
        }
    }
    
    showHint() {
        const hintElement = document.getElementById('hint');
        hintElement.textContent = `💡 Hint: ${this.currentHint}`;
    }
    
    updateScore() {
        document.getElementById('score').textContent = this.score;
    }
    
    showMessage(message, type) {
        const messageElement = document.getElementById('message');
        messageElement.textContent = message;
        messageElement.className = `message ${type}`;
        
        // Clear message after 3 seconds
        setTimeout(() => {
            messageElement.textContent = '';
            messageElement.className = 'message';
        }, 3000);
    }
    
    clearMessage() {
        const messageElement = document.getElementById('message');
        messageElement.textContent = '';
        messageElement.className = 'message';
    }
    
    clearHint() {
        document.getElementById('hint').textContent = '';
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new HalloweenWordPuzzle();
});