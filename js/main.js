// Données de démonstration
let clients = [
    {
        id: 1,
        nom: "Jean Dupont",
        email: "jean.dupont@email.com",
        telephone: "06 12 34 56 78",
        statut: "nouveau",
        entreprise: "Tech Solutions",
        source: "site-web",
        notes: "Client intéressé par nos services de développement web"
    },
    {
        id: 2,
        nom: "Marie Martin",
        email: "marie.martin@email.com",
        telephone: "06 98 76 54 32",
        statut: "contacte",
        entreprise: "Digital Agency",
        source: "linkedin",
        notes: "Premier contact établi, demande de rendez-vous"
    },
    {
        id: 3,
        nom: "Pierre Durand",
        email: "pierre.durand@email.com",
        telephone: "06 45 67 89 01",
        statut: "converti",
        entreprise: "Startup Innov",
        source: "recommandation",
        notes: "Contrat signé pour projet e-commerce"
    }
];

// Variables globales
let currentFilter = 'all';
let currentSourceFilter = 'all';
let searchTerm = '';
let selectedSuggestionIndex = -1;

// Fonctions utilitaires
function formatTelephone(telephone) {
    if (!telephone) return '';
    return telephone.replace(/(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4');
}

function getStatusClass(statut) {
    switch(statut) {
        case 'nouveau': return 'status-nouveau';
        case 'contacte': return 'status-contacte';
        case 'converti': return 'status-converti';
        default: return '';
    }
}

function getStatusText(statut) {
    switch(statut) {
        case 'nouveau': return 'Nouveau';
        case 'contacte': return 'Contacté';
        case 'converti': return 'Converti';
        default: return statut;
    }
}

// Rendu du tableau des clients
function renderClients() {
    const tbody = document.getElementById('clientsTableBody');
    tbody.innerHTML = '';
    
    const filteredClients = clients.filter(client => {
        const matchesFilter = currentFilter === 'all' || client.statut === currentFilter;
        const matchesSourceFilter = currentSourceFilter === 'all' || client.source === currentSourceFilter;
        const matchesSearch = searchTerm === '' || 
                              client.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              client.entreprise.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              (client.notes && client.notes.toLowerCase().includes(searchTerm.toLowerCase()));
        return matchesFilter && matchesSourceFilter && matchesSearch;
    });
    
    filteredClients.forEach(client => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${client.nom}</td>
            <td>${client.email}</td>
            <td>${formatTelephone(client.telephone)}</td>
            <td><span class="status-badge ${getStatusClass(client.statut)}">${getStatusText(client.statut)}</span></td>
            <td>
                <button class="action-btn action-edit" onclick="editClient(${client.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn action-delete" onclick="deleteClient(${client.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Gestion du formulaire
document.getElementById('clientForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const newClient = {
        id: clients.length + 1,
        nom: formData.get('nom'),
        email: formData.get('email'),
        telephone: formData.get('telephone'),
        statut: formData.get('statut'),
        entreprise: formData.get('entreprise'),
        source: formData.get('source'),
        notes: formData.get('notes')
    };
    
    clients.push(newClient);
    renderClients();
    updateDashboardStats();
    drawCharts();
    
    // Réinitialiser le formulaire
    e.target.reset();
    
    // Afficher un message de succès
    showNotification('Client ajouté avec succès!', 'success');
    
    // Scroller vers le tableau
    document.getElementById('clients').scrollIntoView({ behavior: 'smooth' });
});

// Filtrage
document.getElementById('statusFilter').addEventListener('change', function(e) {
    currentFilter = e.target.value;
    renderClients();
});

document.getElementById('sourceFilter').addEventListener('change', function(e) {
    currentSourceFilter = e.target.value;
    renderClients();
});

// Search suggestions
function showSearchSuggestions(searchTerm) {
    const suggestionsContainer = document.getElementById('searchSuggestions');
    
    if (searchTerm.length < 2) {
        suggestionsContainer.classList.remove('active');
        return;
    }
    
    const suggestions = clients.filter(client => 
        client.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (client.entreprise && client.entreprise.toLowerCase().includes(searchTerm.toLowerCase()))
    ).slice(0, 5);
    
    if (suggestions.length === 0) {
        suggestionsContainer.classList.remove('active');
        return;
    }
    
    suggestionsContainer.innerHTML = suggestions.map((client, index) => `
        <div class="suggestion-item" data-index="${index}" onclick="selectSuggestion(${client.id})">
            <div class="suggestion-name">${highlightMatch(client.nom, searchTerm)}</div>
            <div class="suggestion-details">${client.email} ${client.entreprise ? '• ' + client.entreprise : ''}</div>
        </div>
    `).join('');
    
    suggestionsContainer.classList.add('active');
    selectedSuggestionIndex = -1;
}

function highlightMatch(text, searchTerm) {
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<strong>$1</strong>');
}

function selectSuggestion(clientId) {
    const client = clients.find(c => c.id === clientId);
    if (client) {
        document.getElementById('searchInput').value = client.nom;
        searchTerm = client.nom;
        document.getElementById('searchSuggestions').classList.remove('active');
        renderClients();
    }
}

// Recherche
document.getElementById('searchInput').addEventListener('input', function(e) {
    searchTerm = e.target.value;
    renderClients();
    showSearchSuggestions(searchTerm);
});

// Keyboard navigation for suggestions
document.getElementById('searchInput').addEventListener('keydown', function(e) {
    const suggestionsContainer = document.getElementById('searchSuggestions');
    const suggestionItems = suggestionsContainer.querySelectorAll('.suggestion-item');
    
    if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedSuggestionIndex = Math.min(selectedSuggestionIndex + 1, suggestionItems.length - 1);
        updateSuggestionHighlight(suggestionItems);
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
        updateSuggestionHighlight(suggestionItems);
    } else if (e.key === 'Enter') {
        e.preventDefault();
        if (selectedSuggestionIndex >= 0) {
            const clientId = parseInt(suggestionItems[selectedSuggestionIndex].dataset.index);
            const client = clients.filter(c => 
                c.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                c.email.toLowerCase().includes(searchTerm.toLowerCase())
            )[clientId];
            if (client) {
                selectSuggestion(client.id);
            }
        }
    } else if (e.key === 'Escape') {
        suggestionsContainer.classList.remove('active');
        selectedSuggestionIndex = -1;
    }
});

function updateSuggestionHighlight(suggestionItems) {
    suggestionItems.forEach((item, index) => {
        if (index === selectedSuggestionIndex) {
            item.classList.add('highlighted');
        } else {
            item.classList.remove('highlighted');
        }
    });
}

// Close suggestions when clicking outside
document.addEventListener('click', function(e) {
    if (!e.target.closest('.search-container')) {
        document.getElementById('searchSuggestions').classList.remove('active');
    }
});

// Actions sur les clients
function editClient(id) {
    const client = clients.find(c => c.id === id);
    if (client) {
        // Remplir le formulaire avec les données du client
        document.getElementById('nom').value = client.nom;
        document.getElementById('email').value = client.email;
        document.getElementById('telephone').value = client.telephone;
        document.getElementById('statut').value = client.statut;
        document.getElementById('entreprise').value = client.entreprise;
        document.getElementById('source').value = client.source;
        document.getElementById('notes').value = client.notes;
        
        // Scroller vers le formulaire
        document.getElementById('add-client').scrollIntoView({ behavior: 'smooth' });
        
        showNotification('Client chargé pour modification', 'info');
    }
}

function deleteClient(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce client?')) {
        clients = clients.filter(c => c.id !== id);
        renderClients();
        updateDashboardStats();
        drawCharts();
        showNotification('Client supprimé avec succès!', 'success');
    }
}

// Notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Positionner la notification
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.zIndex = '1000';
    notification.style.padding = '1rem 1.5rem';
    notification.style.borderRadius = '8px';
    notification.style.color = 'white';
    notification.style.fontWeight = '500';
    notification.style.boxShadow = 'var(--shadow-md)';
    notification.style.transform = 'translateX(100%)';
    notification.style.transition = 'transform 0.3s ease';
    
    // Couleur selon le type
    if (type === 'success') {
        notification.style.background = 'var(--accent-color)';
    } else if (type === 'error') {
        notification.style.background = '#dc3545';
    } else {
        notification.style.background = 'var(--primary-color)';
    }
    
    // Animation d'entrée
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Disparition automatique
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Dashboard Functions
function updateDashboardStats() {
    const totalClients = clients.length;
    const convertedClients = clients.filter(c => c.statut === 'converti').length;
    const newClients = clients.filter(c => c.statut === 'nouveau').length;
    const conversionRate = totalClients > 0 ? Math.round((convertedClients / totalClients) * 100) : 0;
    
    // Update statistics cards
    document.getElementById('totalClients').textContent = totalClients;
    document.getElementById('conversionRate').textContent = conversionRate + '%';
    document.getElementById('newClients').textContent = newClients;
    document.getElementById('recentActivity').textContent = clients.length; // Simplified for demo
    
    // Animate numbers
    animateNumber('totalClients', totalClients);
    animateNumber('conversionRate', conversionRate, '%');
    animateNumber('newClients', newClients);
    animateNumber('recentActivity', clients.length);
}

function animateNumber(elementId, target, suffix = '') {
    const element = document.getElementById(elementId);
    const duration = 1000;
    const start = 0;
    const increment = target / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.round(current) + suffix;
    }, 16);
}

function drawCharts() {
    drawStatusChart();
    drawSourceChart();
}

function drawStatusChart() {
    const canvas = document.getElementById('statusChart');
    const ctx = canvas.getContext('2d');
    
    // Calculate status distribution
    const statusCounts = {
        nouveau: clients.filter(c => c.statut === 'nouveau').length,
        contacte: clients.filter(c => c.statut === 'contacte').length,
        converti: clients.filter(c => c.statut === 'converti').length
    };
    
    const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);
    const colors = ['#FAEE1C', '#9C1DE8', '#F1568F'];
    
    // Draw pie chart
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;
    
    let currentAngle = -Math.PI / 2;
    
    Object.entries(statusCounts).forEach(([status, count], index) => {
        const sliceAngle = (count / total) * 2 * Math.PI;
        
        // Draw slice
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.lineTo(centerX, centerY);
        ctx.fillStyle = colors[index];
        ctx.fill();
        
        // Draw label
        const labelAngle = currentAngle + sliceAngle / 2;
        const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
        const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
        
        ctx.fillStyle = 'white';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const percentage = Math.round((count / total) * 100);
        ctx.fillText(percentage + '%', labelX, labelY);
        
        currentAngle += sliceAngle;
    });
    
    // Draw legend
    const legendY = canvas.height - 30;
    const legendItems = ['Nouveau', 'Contacté', 'Converti'];
    let legendX = 20;
    
    legendItems.forEach((item, index) => {
        ctx.fillStyle = colors[index];
        ctx.fillRect(legendX, legendY, 15, 15);
        
        ctx.fillStyle = '#2d3748';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(item, legendX + 20, legendY + 12);
        
        legendX += 100;
    });
}

function drawSourceChart() {
    const canvas = document.getElementById('sourceChart');
    const ctx = canvas.getContext('2d');
    
    // Calculate source distribution
    const sourceCounts = {};
    clients.forEach(client => {
        sourceCounts[client.source] = (sourceCounts[client.source] || 0) + 1;
    });
    
    const sources = Object.keys(sourceCounts);
    const counts = Object.values(sourceCounts);
    const maxCount = Math.max(...counts);
    
    const barWidth = 60;
    const barSpacing = 20;
    const chartHeight = canvas.height - 60;
    const startX = 40;
    const startY = canvas.height - 40;
    
    // Draw bars
    sources.forEach((source, index) => {
        const barHeight = (counts[index] / maxCount) * chartHeight;
        const x = startX + index * (barWidth + barSpacing);
        const y = startY - barHeight;
        
        // Draw bar
        const gradient = ctx.createLinearGradient(0, y, 0, startY);
        gradient.addColorStop(0, '#571B97');
        gradient.addColorStop(1, '#9C1DE8');
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Draw value
        ctx.fillStyle = '#2d3748';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(counts[index], x + barWidth / 2, y - 10);
        
        // Draw label
        ctx.font = '12px Arial';
        ctx.fillText(source, x + barWidth / 2, startY + 20);
    });
    
    // Draw axes
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX - 10, startY);
    ctx.lineTo(startX + sources.length * (barWidth + barSpacing), startY);
    ctx.stroke();
}

// Sidebar functionality
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    
    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
    
    // Prevent body scroll when sidebar is open on mobile
    if (sidebar.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

function closeSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');
    
    sidebar.classList.remove('active');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

// Close sidebar when clicking on navigation links (mobile)
document.querySelectorAll('.sidebar .nav-link').forEach(link => {
    link.addEventListener('click', function() {
        if (window.innerWidth <= 768) {
            closeSidebar();
        }
    });
});

// Close sidebar on window resize if desktop
window.addEventListener('resize', function() {
    if (window.innerWidth > 768) {
        closeSidebar();
    }
});

// Touch gesture support for mobile sidebar
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', function(e) {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipeGesture();
});

function handleSwipeGesture() {
    const swipeThreshold = 50;
    const swipeDistance = touchEndX - touchStartX;
    
    // Swipe right to open sidebar
    if (swipeDistance > swipeThreshold && touchStartX < 50) {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        sidebar.classList.add('active');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    // Swipe left to close sidebar
    if (swipeDistance < -swipeThreshold && touchStartX > window.innerWidth - 50) {
        closeSidebar();
    }
}

// Navigation active state
function updateActiveNav() {
    const navLinks = document.querySelectorAll('.sidebar .nav-link');
    const currentHash = window.location.hash || '#dashboard';
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === currentHash) {
            link.classList.add('active');
        }
    });
    
    // Update page title
    const pageTitle = document.querySelector('.page-title');
    if (pageTitle) {
        const titles = {
            '#dashboard': 'Tableau de Bord',
            '#clients': 'Liste des Clients',
            '#add-client': 'Ajouter un Client'
        };
        pageTitle.textContent = titles[currentHash] || 'Mini CRM';
    }
    
    // Show/hide sections based on current hash
    showSection(currentHash);
}

// Section visibility control
function showSection(sectionId) {
    const sections = ['dashboard', 'clients', 'add-client'];
    
    sections.forEach(id => {
        const section = document.getElementById(id);
        if (section) {
            if (id === sectionId.substring(1)) { // Remove # from hash
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
            }
        }
    });
}

// Export functionality
function exportData() {
    const csvContent = [
        ['Nom', 'Email', 'Téléphone', 'Statut', 'Entreprise', 'Source', 'Notes'],
        ...clients.map(client => [
            client.nom,
            client.email,
            client.telephone,
            client.statut,
            client.entreprise,
            client.source,
            client.notes
        ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'clients_' + new Date().toISOString().split('T')[0] + '.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Données exportées avec succès!', 'success');
}

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    renderClients();
    updateDashboardStats();
    drawCharts();
    updateActiveNav();
    
    // Initially show only dashboard section
    showSection('#dashboard');
});

// Update navigation on hash change
window.addEventListener('hashchange', updateActiveNav);

// Handle navigation clicks
document.querySelectorAll('.sidebar .nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        window.location.hash = targetId;
        updateActiveNav();
    });
});
