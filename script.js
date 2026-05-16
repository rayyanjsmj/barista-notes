// Get DOM elements
const noteForm = document.getElementById('noteForm');
const coffeeNameInput = document.getElementById('coffeeName');
const coffeeTypeSelect = document.getElementById('coffeeType');
const recipeTextarea = document.getElementById('recipe');
const ratingSelect = document.getElementById('rating');
const notesList = document.getElementById('notesList');

// Load notes from localStorage on page load
document.addEventListener('DOMContentLoaded', () => {
    displayNotes();
});

// Handle form submission
noteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const note = {
        id: Date.now(),
        name: coffeeNameInput.value.trim(),
        type: coffeeTypeSelect.value,
        recipe: recipeTextarea.value.trim(),
        rating: ratingSelect.value,
        date: new Date().toLocaleDateString()
    };

    // Save to localStorage
    saveNote(note);

    // Reset form
    noteForm.reset();

    // Refresh display
    displayNotes();
});

// Save note to localStorage
function saveNote(note) {
    let notes = JSON.parse(localStorage.getItem('baristaNotess')) || [];
    notes.push(note);
    localStorage.setItem('baristaNotess', JSON.stringify(notes));
}

// Get all notes from localStorage
function getNotes() {
    return JSON.parse(localStorage.getItem('baristaNotess')) || [];
}

// Display all notes
function displayNotes() {
    const notes = getNotes();
    
    if (notes.length === 0) {
        notesList.innerHTML = '<p class="empty-message">No notes yet. Add one to get started!</p>';
        return;
    }

    // Sort by date (newest first)
    notes.sort((a, b) => b.id - a.id);

    notesList.innerHTML = notes.map(note => `
        <div class="note-card">
            <div class="note-header">
                <div>
                    <div class="note-title">${escapeHtml(note.name)}</div>
                    <span class="note-type">${escapeHtml(note.type)}</span>
                    ${note.date ? `<p style="color: #999; font-size: 0.85em; margin-top: 5px;">${note.date}</p>` : ''}
                </div>
                ${note.rating ? `<div class="note-rating">${getStarRating(note.rating)}</div>` : ''}
            </div>
            ${note.recipe ? `<div class="note-content">${escapeHtml(note.recipe)}</div>` : ''}
            <button class="btn-delete" onclick="deleteNote(${note.id})">Delete</button>
        </div>
    `).join('');
}

// Delete a note
function deleteNote(id) {
    if (confirm('Are you sure you want to delete this note?')) {
        let notes = getNotes();
        notes = notes.filter(note => note.id !== id);
        localStorage.setItem('baristaNotess', JSON.stringify(notes));
        displayNotes();
    }
}

// Convert rating number to stars
function getStarRating(rating) {
    const stars = {
        '1': '⭐',
        '2': '⭐⭐',
        '3': '⭐⭐⭐',
        '4': '⭐⭐⭐⭐',
        '5': '⭐⭐⭐⭐⭐'
    };
    return stars[rating] || '';
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}