// Data Management
const DataManager = {
    storage: {
        shots: 'barista_shots',
        beans: 'barista_beans',
        equipment: 'barista_equipment',
        profiles: 'barista_profiles',
        settings: 'barista_settings'
    },

    getShotData() {
        return JSON.parse(localStorage.getItem(this.storage.shots)) || [];
    },

    saveShotData(data) {
        localStorage.setItem(this.storage.shots, JSON.stringify(data));
    },

    addShot(shot) {
        const shots = this.getShotData();
        const newShot = {
            ...shot,
            id: Date.now(),
            timestamp: new Date().toISOString()
        };
        shots.push(newShot);
        this.saveShotData(shots);
        return newShot;
    },

    updateShot(id, updates) {
        let shots = this.getShotData();
        shots = shots.map(s => s.id === id ? { ...s, ...updates } : s);
        this.saveShotData(shots);
    },

    deleteShot(id) {
        let shots = this.getShotData();
        shots = shots.filter(s => s.id !== id);
        this.saveShotData(shots);
    },

    getBeanData() {
        return JSON.parse(localStorage.getItem(this.storage.beans)) || [];
    },

    saveBeanData(data) {
        localStorage.setItem(this.storage.beans, JSON.stringify(data));
    },

    addBean(bean) {
        const beans = this.getBeanData();
        const newBean = {
            ...bean,
            id: Date.now()
        };
        beans.push(newBean);
        this.saveBeanData(beans);
        return newBean;
    },

    deleteBean(id) {
        let beans = this.getBeanData();
        beans = beans.filter(b => b.id !== id);
        this.saveBeanData(beans);
    },

    getEquipmentData() {
        return JSON.parse(localStorage.getItem(this.storage.equipment)) || [];
    },

    saveEquipmentData(data) {
        localStorage.setItem(this.storage.equipment, JSON.stringify(data));
    },

    addEquipment(equipment) {
        const equipmentList = this.getEquipmentData();
        const newEquipment = {
            ...equipment,
            id: Date.now()
        };
        equipmentList.push(newEquipment);
        this.saveEquipmentData(equipmentList);
        return newEquipment;
    },

    deleteEquipment(id) {
        let equipmentList = this.getEquipmentData();
        equipmentList = equipmentList.filter(e => e.id !== id);
        this.saveEquipmentData(equipmentList);
    },

    getProfileData() {
        return JSON.parse(localStorage.getItem(this.storage.profiles)) || [];
    },

    saveProfileData(data) {
        localStorage.setItem(this.storage.profiles, JSON.stringify(data));
    },

    addProfile(profile) {
        const profiles = this.getProfileData();
        const newProfile = {
            ...profile,
            id: Date.now()
        };
        profiles.push(newProfile);
        this.saveProfileData(profiles);
        return newProfile;
    },

    deleteProfile(id) {
        let profiles = this.getProfileData();
        profiles = profiles.filter(p => p.id !== id);
        this.saveProfileData(profiles);
    },

    clearAllData() {
        localStorage.clear();
    },

    exportData() {
        return {
            shots: this.getShotData(),
            beans: this.getBeanData(),
            equipment: this.getEquipmentData(),
            profiles: this.getProfileData(),
            exportDate: new Date().toISOString()
        };
    },

    importData(data) {
        if (data.shots) this.saveShotData(data.shots);
        if (data.beans) this.saveBeanData(data.beans);
        if (data.equipment) this.saveEquipmentData(data.equipment);
        if (data.profiles) this.saveProfileData(data.profiles);
    }
};

// UI Manager
const UIManager = {
    showNotification(message, isError = false) {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.add('show');
        if (isError) toast.classList.add('error');
        else toast.classList.remove('error');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    },

    switchPage(pageName) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        
        // Show selected page
        const page = document.getElementById(pageName);
        if (page) page.classList.add('active');
        
        // Update nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === pageName) link.classList.add('active');
        });
    },

    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add('active');
    },

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('active');
    },

    formatDate(isoString) {
        const date = new Date(isoString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    },

    formatTime(seconds) {
        return seconds ? `${seconds}s` : '-';
    },

    getStarRating(rating) {
        if (!rating) return '-';
        return '⭐'.repeat(rating);
    },

    updateDashboard() {
        const shots = DataManager.getShotData();
        const beans = DataManager.getBeanData();
        const equipment = DataManager.getEquipmentData();

        // Update stats
        document.getElementById('totalShots').textContent = shots.length;
        document.getElementById('totalBeans').textContent = beans.length;
        document.getElementById('equipmentCount').textContent = equipment.length;

        // Calculate average rating
        const ratedShots = shots.filter(s => s.rating);
        const avgRating = ratedShots.length > 0 
            ? (ratedShots.reduce((sum, s) => sum + parseInt(s.rating), 0) / ratedShots.length).toFixed(1)
            : '-';
        document.getElementById('avgRating').textContent = avgRating;

        // Recent shots
        const recentList = document.getElementById('recentShotsList');
        const recent = shots.slice(-5).reverse();
        
        if (recent.length === 0) {
            recentList.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No shots logged yet</p>';
            return;
        }

        recentList.innerHTML = recent.map(shot => `
            <div class="shot-card">
                <div class="card-title">${shot.drinkType || 'Espresso'}</div>
                <div class="card-meta">
                    <span>${this.formatDate(shot.timestamp)}</span>
                    <span class="card-rating">${this.getStarRating(shot.rating)}</span>
                </div>
                <div class="card-content">
                    <p><strong>Dose:</strong> ${shot.doseIn}g</p>
                    <p><strong>Time:</strong> ${this.formatTime(shot.actualTime)}</p>
                    <p><strong>Output:</strong> ${shot.actualOutput}g</p>
                </div>
                <div class="card-actions">
                    <button class="btn btn-small btn-secondary" onclick="editShot(${shot.id})">Edit</button>
                    <button class="btn btn-small btn-danger" onclick="deleteShot(${shot.id})">Delete</button>
                </div>
            </div>
        `).join('');
    },

    renderShotsList() {
        const shots = DataManager.getShotData();
        const container = document.getElementById('shotsList');
        const filter = document.getElementById('shotFilter').value.toLowerCase();

        const filtered = shots.filter(s => 
            (s.drinkType && s.drinkType.toLowerCase().includes(filter)) ||
            (s.tastingNotes && s.tastingNotes.toLowerCase().includes(filter))
        );

        if (filtered.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No shots found</p>';
            return;
        }

        container.innerHTML = filtered.reverse().map(shot => `
            <div class="shot-card">
                <div class="card-title">${shot.drinkType || 'Espresso'}</div>
                <div class="card-subtitle">${this.formatDate(shot.timestamp)}</div>
                <div class="card-content">
                    <p><strong>Dose:</strong> ${shot.doseIn}g → ${shot.actualOutput || '-'}g</p>
                    <p><strong>Time:</strong> ${shot.expectedTime}s → ${this.formatTime(shot.actualTime)}</p>
                    <p><strong>Grind:</strong> ${shot.grindSetting}</p>
                    ${shot.tastingNotes ? `<p><strong>Notes:</strong> ${shot.tastingNotes}</p>` : ''}
                </div>
                <div class="card-meta">
                    <span class="card-rating">${this.getStarRating(shot.rating)}</span>
                </div>
                <div class="card-actions">
                    <button class="btn btn-small btn-secondary" onclick="editShot(${shot.id})">Edit</button>
                    <button class="btn btn-small btn-danger" onclick="deleteShot(${shot.id})">Delete</button>
                </div>
            </div>
        `).join('');
    },

    renderBeansList() {
        const beans = DataManager.getBeanData();
        const container = document.getElementById('beansList');

        if (beans.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No beans added yet</p>';
            return;
        }

        container.innerHTML = beans.map(bean => `
            <div class="bean-card">
                <div class="card-title">${bean.name}</div>
                <div class="card-subtitle">${bean.roaster || 'Unknown Roaster'}</div>
                <div class="card-content">
                    ${bean.origin ? `<p><strong>Origin:</strong> ${bean.origin}</p>` : ''}
                    ${bean.roastDate ? `<p><strong>Roasted:</strong> ${bean.roastDate}</p>` : ''}
                    ${bean.notes ? `<p><strong>Notes:</strong> ${bean.notes}</p>` : ''}
                </div>
                <div class="card-actions">
                    <button class="btn btn-small btn-secondary" onclick="editBean(${bean.id})">Edit</button>
                    <button class="btn btn-small btn-danger" onclick="deleteBean(${bean.id})">Delete</button>
                </div>
            </div>
        `).join('');
    },

    renderEquipmentList() {
        const equipment = DataManager.getEquipmentData();
        const container = document.getElementById('equipmentList');

        if (equipment.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No equipment added yet</p>';
            return;
        }

        container.innerHTML = equipment.map(item => `
            <div class="equipment-card">
                <div class="card-title">${item.name}</div>
                <div class="card-subtitle">${item.type}</div>
                <div class="card-content">
                    ${item.notes ? `<p>${item.notes}</p>` : '<p>No notes</p>'}
                </div>
                <div class="card-actions">
                    <button class="btn btn-small btn-secondary" onclick="editEquipment(${item.id})">Edit</button>
                    <button class="btn btn-small btn-danger" onclick="deleteEquipment(${item.id})">Delete</button>
                </div>
            </div>
        `).join('');
    },

    renderProfilesList() {
        const profiles = DataManager.getProfileData();
        const container = document.getElementById('profilesList');

        if (profiles.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No profiles added yet</p>';
            return;
        }

        container.innerHTML = profiles.map(profile => `
            <div class="profile-card">
                <div style="display: flex; gap: 15px; align-items: center; margin-bottom: 15px;">
                    <div style="width: 50px; height: 50px; border-radius: 50%; background: ${profile.avatar || '#8B4513'};"></div>
                    <div>
                        <div class="card-title" style="margin: 0;">${profile.name}</div>
                        <div class="card-subtitle" style="margin: 0;">${profile.role || 'User'}</div>
                    </div>
                </div>
                <div class="card-actions">
                    <button class="btn btn-small btn-secondary" onclick="editProfile(${profile.id})">Edit</button>
                    <button class="btn btn-small btn-danger" onclick="deleteProfile(${profile.id})">Delete</button>
                </div>
            </div>
        `).join('');
    },

    populateSelects() {
        const beans = DataManager.getBeanData();
        const equipment = DataManager.getEquipmentData();

        // Populate bean select
        const beanSelect = document.getElementById('shotBean');
        beanSelect.innerHTML = '<option value="">Select a bean</option>' + 
            beans.map(b => `<option value="${b.id}">${b.name}</option>`).join('');

        // Populate machine select
        const machineSelect = document.getElementById('shotMachine');
        const machines = equipment.filter(e => e.type === 'Machine');
        machineSelect.innerHTML = '<option value="">Select a machine</option>' + 
            machines.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
    }
};

// Event Handlers
function initializeApp() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            UIManager.switchPage(link.dataset.page);
            if (link.dataset.page === 'shots') UIManager.renderShotsList();
            if (link.dataset.page === 'beans') UIManager.renderBeansList();
            if (link.dataset.page === 'equipment') UIManager.renderEquipmentList();
            if (link.dataset.page === 'profiles') UIManager.renderProfilesList();
            if (link.dataset.page === 'dashboard') UIManager.updateDashboard();
        });
    });

    // Dashboard
    UIManager.updateDashboard();

    // Shot Modal
    document.getElementById('logShotBtn').addEventListener('click', () => {
        UIManager.populateSelects();
        UIManager.openModal('shotModal');
    });

    document.getElementById('closeShotModal').addEventListener('click', () => {
        UIManager.closeModal('shotModal');
    });

    document.getElementById('cancelShotBtn').addEventListener('click', () => {
        UIManager.closeModal('shotModal');
    });

    document.getElementById('shotForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const shot = {
            beanId: document.getElementById('shotBean').value,
            machineId: document.getElementById('shotMachine').value,
            doseIn: parseFloat(document.getElementById('doseIn').value),
            grindSetting: document.getElementById('grindSetting').value,
            expectedTime: parseFloat(document.getElementById('expectedTime').value),
            expectedOutput: parseFloat(document.getElementById('expectedOutput').value),
            actualTime: document.getElementById('actualTime').value ? parseFloat(document.getElementById('actualTime').value) : null,
            actualOutput: document.getElementById('actualOutput').value ? parseFloat(document.getElementById('actualOutput').value) : null,
            rating: document.querySelector('input[name="rating"]:checked').value || null,
            drinkType: document.getElementById('drinkType').value,
            tastingNotes: document.getElementById('tastingNotes').value
        };
        
        DataManager.addShot(shot);
        UIManager.showNotification('Shot saved successfully!');
        UIManager.closeModal('shotModal');
        e.target.reset();
        UIManager.updateDashboard();
    });

    // Bean Modal
    document.getElementById('addBeanBtn').addEventListener('click', () => {
        UIManager.openModal('beanModal');
    });

    document.getElementById('closeBeanModal').addEventListener('click', () => {
        UIManager.closeModal('beanModal');
    });

    document.getElementById('cancelBeanBtn').addEventListener('click', () => {
        UIManager.closeModal('beanModal');
    });

    document.getElementById('beanForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const bean = {
            name: document.getElementById('beanName').value,
            roaster: document.getElementById('beanRoaster').value,
            origin: document.getElementById('beanOrigin').value,
            roastDate: document.getElementById('roastDate').value,
            notes: document.getElementById('beanNotes').value
        };
        
        DataManager.addBean(bean);
        UIManager.showNotification('Bean added successfully!');
        UIManager.closeModal('beanModal');
        e.target.reset();
        UIManager.renderBeansList();
    });

    // Equipment Modal
    document.getElementById('addEquipmentBtn').addEventListener('click', () => {
        UIManager.openModal('equipmentModal');
    });

    document.getElementById('closeEquipmentModal').addEventListener('click', () => {
        UIManager.closeModal('equipmentModal');
    });

    document.getElementById('cancelEquipmentBtn').addEventListener('click', () => {
        UIManager.closeModal('equipmentModal');
    });

    document.getElementById('equipmentForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const equipment = {
            name: document.getElementById('equipmentName').value,
            type: document.getElementById('equipmentType').value,
            notes: document.getElementById('equipmentNotes').value
        };
        
        DataManager.addEquipment(equipment);
        UIManager.showNotification('Equipment added successfully!');
        UIManager.closeModal('equipmentModal');
        e.target.reset();
        UIManager.renderEquipmentList();
    });

    // Profile Modal
    document.getElementById('addProfileBtn').addEventListener('click', () => {
        UIManager.openModal('profileModal');
    });

    document.getElementById('closeProfileModal').addEventListener('click', () => {
        UIManager.closeModal('profileModal');
    });

    document.getElementById('cancelProfileBtn').addEventListener('click', () => {
        UIManager.closeModal('profileModal');
    });

    document.getElementById('profileForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const profile = {
            name: document.getElementById('profileName').value,
            role: document.getElementById('profileRole').value,
            avatar: document.getElementById('profileAvatar').value
        };
        
        DataManager.addProfile(profile);
        UIManager.showNotification('Profile added successfully!');
        UIManager.closeModal('profileModal');
        e.target.reset();
        UIManager.renderProfilesList();
    });

    // Filter shots
    document.getElementById('shotFilter').addEventListener('input', () => {
        UIManager.renderShotsList();
    });

    // Settings
    const darkModeToggle = document.getElementById('darkMode');
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.checked = true;
    }
    
    darkModeToggle.addEventListener('change', () => {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', darkModeToggle.checked);
    });

    document.getElementById('exportBtn').addEventListener('click', () => {
        const data = DataManager.exportData();
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `barista-notes-${new Date().getTime()}.json`;
        a.click();
        UIManager.showNotification('Data exported successfully!');
    });

    document.getElementById('importBtn').addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/json';
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.addEventListener('load', (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    DataManager.importData(data);
                    UIManager.showNotification('Data imported successfully!');
                    UIManager.updateDashboard();
                } catch (err) {
                    UIManager.showNotification('Error importing data', true);
                }
            });
            reader.readAsText(file);
        });
        input.click();
    });

    document.getElementById('clearBtn').addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all data? This cannot be undone.')) {
            DataManager.clearAllData();
            UIManager.showNotification('All data cleared');
            UIManager.updateDashboard();
        }
    });
}

// Helper functions for inline onclick
function editShot(id) {
    // Implementation for editing
    UIManager.showNotification('Edit feature coming soon', true);
}

function deleteShot(id) {
    if (confirm('Are you sure you want to delete this shot?')) {
        DataManager.deleteShot(id);
        UIManager.showNotification('Shot deleted');
        UIManager.updateDashboard();
        UIManager.renderShotsList();
    }
}

function editBean(id) {
    UIManager.showNotification('Edit feature coming soon', true);
}

function deleteBean(id) {
    if (confirm('Are you sure?')) {
        DataManager.deleteBean(id);
        UIManager.showNotification('Bean deleted');
        UIManager.renderBeansList();
    }
}

function editEquipment(id) {
    UIManager.showNotification('Edit feature coming soon', true);
}

function deleteEquipment(id) {
    if (confirm('Are you sure?')) {
        DataManager.deleteEquipment(id);
        UIManager.showNotification('Equipment deleted');
        UIManager.renderEquipmentList();
    }
}

function editProfile(id) {
    UIManager.showNotification('Edit feature coming soon', true);
}

function deleteProfile(id) {
    if (confirm('Are you sure?')) {
        DataManager.deleteProfile(id);
        UIManager.showNotification('Profile deleted');
        UIManager.renderProfilesList();
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', initializeApp);
