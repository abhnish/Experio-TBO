// Global state management
const appState = {
    currentScreen: 'landing',
    tripData: {
        intent: '',
        group: '',
        destination: '',
        destinationType: 'flexible',
        budget: 50000,
        duration: 4,
        food: 'veg',
        companions: 2,
        selectedDestination: null,
        itinerary: {},
        experiences: [],
        booking: {}
    }
};

// Screen navigation
function showScreen(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        screen.classList.remove('active');
    });
    
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
        appState.currentScreen = screenId;
        
        // Add animation
        targetScreen.classList.add('fade-in');
        setTimeout(() => {
            targetScreen.classList.remove('fade-in');
        }, 300);
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    showScreen('landing-screen');
});

// Event Listeners
function initializeEventListeners() {
    // Landing screen listeners
    document.getElementById('voice-btn').addEventListener('click', handleVoiceInput);
    document.getElementById('search-btn').addEventListener('click', handleTextSearch);
    document.getElementById('trip-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleTextSearch();
        }
    });
    
    // Intent chips
    document.querySelectorAll('.intent-chip').forEach(chip => {
        chip.addEventListener('click', function() {
            document.querySelectorAll('.intent-chip').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            appState.tripData.intent = this.dataset.intent;
        });
    });
    
    // Group chips
    document.querySelectorAll('.group-chip').forEach(chip => {
        chip.addEventListener('click', function() {
            document.querySelectorAll('.group-chip').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            appState.tripData.group = this.dataset.group;
        });
    });
    
    // Preferences screen listeners
    document.getElementById('preferences-back').addEventListener('click', () => showScreen('landing-screen'));
    document.getElementById('continue-to-discovery').addEventListener('click', continueToDiscovery);
    
    // Destination options
    document.querySelectorAll('.destination-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.destination-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            appState.tripData.destinationType = this.dataset.destination;
            
            const destinationInput = document.getElementById('destination-input');
            if (this.dataset.destination === 'fixed') {
                destinationInput.style.display = 'block';
            } else {
                destinationInput.style.display = 'none';
            }
        });
    });
    
    // Budget slider
    const budgetRange = document.getElementById('budget-range');
    const budgetValue = document.getElementById('budget-value');
    budgetRange.addEventListener('input', function() {
        appState.tripData.budget = parseInt(this.value);
        budgetValue.textContent = `₹${this.value.toLocaleString('en-IN')}`;
    });
    
    // Duration buttons
    document.querySelectorAll('.duration-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            appState.tripData.duration = parseInt(this.dataset.days);
        });
    });
    
    // Compare durations
    document.getElementById('compare-durations').addEventListener('click', function() {
        const comparison = document.getElementById('duration-comparison');
        comparison.style.display = comparison.style.display === 'none' ? 'grid' : 'none';
    });
    
    // Food options
    document.querySelectorAll('.food-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.food-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            appState.tripData.food = this.dataset.food;
        });
    });
    
    // Companion count
    document.getElementById('companion-count').addEventListener('input', function() {
        appState.tripData.companions = parseInt(this.value);
    });
    
    // Discovery screen listeners
    document.getElementById('discovery-back').addEventListener('click', () => showScreen('preferences-screen'));
    
    // Itinerary screen listeners
    document.getElementById('itinerary-back').addEventListener('click', () => showScreen('discovery-screen'));
    document.getElementById('continue-to-experiences').addEventListener('click', continueToExperiences);
    
    // Duration toggle in itinerary
    document.querySelectorAll('.duration-toggle-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.duration-toggle-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            appState.tripData.duration = parseInt(this.dataset.days);
            generateItinerary();
        });
    });
    
    // Experiences screen listeners
    document.getElementById('experiences-back').addEventListener('click', () => showScreen('itinerary-screen'));
    document.getElementById('continue-to-booking').addEventListener('click', continueToBooking);
    
    // Experience tabs (updated for new layout)
    document.querySelectorAll('.category-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            loadExperiences(this.dataset.category);
        });
    });
    
    // Budget filter range
    const budgetFilterRange = document.getElementById('budget-filter-range');
    const budgetFilterValue = document.getElementById('budget-filter-value');
    budgetFilterRange.addEventListener('input', function() {
        budgetFilterValue.textContent = `₹${parseInt(this.value).toLocaleString('en-IN')}`;
    });
    
    // Budget preset buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const budget = parseInt(this.dataset.budget);
            budgetFilterRange.value = budget;
            budgetFilterValue.textContent = `₹${budget.toLocaleString('en-IN')}`;
        });
    });
    
    // Filter actions
    document.querySelector('.clear-filters-btn').addEventListener('click', clearAllFilters);
    document.querySelector('.apply-filters-btn').addEventListener('click', applyFilters);
    
    // Booking screen listeners
    document.getElementById('booking-back').addEventListener('click', () => showScreen('experiences-screen'));
    document.getElementById('book-now').addEventListener('click', completeBooking);
    
    // Confirmation screen listeners
    document.getElementById('plan-new-trip').addEventListener('click', resetApp);
    document.getElementById('change-hotel').addEventListener('click', () => showScreen('booking-screen'));
    document.getElementById('add-experience').addEventListener('click', () => showScreen('experiences-screen'));
    document.getElementById('modify-dates').addEventListener('click', () => showScreen('preferences-screen'));
    document.getElementById('download-itinerary').addEventListener('click', downloadItinerary);
    document.getElementById('share-trip').addEventListener('click', shareTrip);
}

// Voice input handler
function handleVoiceInput() {
    const voiceBtn = document.getElementById('voice-btn');
    const voiceIndicator = document.getElementById('voice-indicator');
    
    // Simulate voice recognition
    voiceBtn.style.display = 'none';
    voiceIndicator.style.display = 'block';
    
    setTimeout(() => {
        voiceIndicator.style.display = 'none';
        voiceBtn.style.display = 'flex';
        
        // Simulate recognized text
        const recognizedText = "I want a 5-day beach vacation with friends under ₹50,000";
        document.getElementById('trip-input').value = recognizedText;
        
        // Parse the recognized text
        parseTripInput(recognizedText);
    }, 3000);
}

// Text search handler
function handleTextSearch() {
    const input = document.getElementById('trip-input').value.trim();
    if (input) {
        parseTripInput(input);
        showScreen('preferences-screen');
    }
}

// Parse trip input using NLP simulation
function parseTripInput(input) {
    const text = input.toLowerCase();
    
    // Extract duration
    const durationMatch = text.match(/(\d+)-day/);
    if (durationMatch) {
        appState.tripData.duration = parseInt(durationMatch[1]);
    }
    
    // Extract budget
    const budgetMatch = text.match(/₹?([\d,]+)/);
    if (budgetMatch) {
        appState.tripData.budget = parseInt(budgetMatch[1].replace(',', ''));
    }
    
    // Extract intent
    if (text.includes('beach')) appState.tripData.intent = 'beach';
    else if (text.includes('adventure') || text.includes('mountain')) appState.tripData.intent = 'adventure';
    else if (text.includes('culture') || text.includes('heritage')) appState.tripData.intent = 'culture';
    else if (text.includes('relax') || text.includes('spa')) appState.tripData.intent = 'relaxation';
    
    // Extract group type
    if (text.includes('friends')) appState.tripData.group = 'friends';
    else if (text.includes('family')) appState.tripData.group = 'family';
    else if (text.includes('solo')) appState.tripData.group = 'solo';
    
    // Update UI
    updatePreferencesUI();
}

// Update preferences UI based on parsed data
function updatePreferencesUI() {
    // Update intent chips
    document.querySelectorAll('.intent-chip').forEach(chip => {
        chip.classList.toggle('active', chip.dataset.intent === appState.tripData.intent);
    });
    
    // Update group chips
    document.querySelectorAll('.group-chip').forEach(chip => {
        chip.classList.toggle('active', chip.dataset.group === appState.tripData.group);
    });
    
    // Update budget
    document.getElementById('budget-range').value = appState.tripData.budget;
    document.getElementById('budget-value').textContent = `₹${appState.tripData.budget.toLocaleString('en-IN')}`;
    
    // Update duration
    document.querySelectorAll('.duration-btn').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.days) === appState.tripData.duration);
    });
    
    // Update companions
    document.getElementById('companion-count').value = appState.tripData.companions;
}

// Continue to discovery screen
function continueToDiscovery() {
    generateDestinations();
    showScreen('discovery-screen');
}

// Generate destination cards
function generateDestinations() {
    const destinations = getDestinationsForIntent();
    const container = document.getElementById('destination-cards');
    container.innerHTML = '';
    
    destinations.forEach((dest, index) => {
        const card = createDestinationCard(dest);
        container.appendChild(card);
        
        // Add staggered animation
        setTimeout(() => {
            card.classList.add('slide-up');
        }, index * 100);
    });
}

// Get destinations based on intent
function getDestinationsForIntent() {
    const destinations = {
        beach: [
            { name: 'Goa', type: 'Beach Paradise', budget: '₹35,000-₹50,000', duration: '4-6 days', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop' },
            { name: 'Kerala', type: 'Backwaters & Beaches', budget: '₹40,000-₹60,000', duration: '5-7 days', image: 'https://images.unsplash.com/photo-1605538253538-0e4ac8b1d4a0?w=400&h=300&fit=crop' },
            { name: 'Andaman', type: 'Island Adventure', budget: '₹45,000-₹70,000', duration: '5-7 days', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop' }
        ],
        adventure: [
            { name: 'Rishikesh', type: 'Adventure Sports', budget: '₹25,000-₹40,000', duration: '3-5 days', image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=400&h=300&fit=crop' },
            { name: 'Manali', type: 'Mountain Trekking', budget: '₹30,000-₹50,000', duration: '5-7 days', image: 'https://images.unsplash.com/photo-1626627841199-7079a5ca99c1?w=400&h=300&fit=crop' },
            { name: 'Ladakh', type: 'High Altitude', budget: '₹50,000-₹80,000', duration: '7-10 days', image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=400&h=300&fit=crop' }
        ],
        culture: [
            { name: 'Rajasthan', type: 'Royal Heritage', budget: '₹35,000-₹55,000', duration: '5-7 days', image: 'https://images.unsplash.com/photo-1524492412937-b28074a5607e?w=400&h=300&fit=crop' },
            { name: 'Varanasi', type: 'Spiritual Journey', budget: '₹20,000-₹35,000', duration: '3-5 days', image: 'https://images.unsplash.com/photo-1524492412937-b28074a5607e?w=400&h=300&fit=crop' },
            { name: 'Khajuraho', type: 'Ancient Temples', budget: '₹25,000-₹40,000', duration: '3-4 days', image: 'https://images.unsplash.com/photo-1524492412937-b28074a5607e?w=400&h=300&fit=crop' }
        ],
        relaxation: [
            { name: 'Coorg', type: 'Coffee Plantations', budget: '₹25,000-₹40,000', duration: '3-5 days', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop' },
            { name: 'Munnar', type: 'Tea Gardens', budget: '₹30,000-₹45,000', duration: '4-6 days', image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop' },
            { name: 'Udaipur', type: 'Lakes & Palaces', budget: '₹35,000-₹55,000', duration: '4-6 days', image: 'https://images.unsplash.com/photo-1524492412937-b28074a5607e?w=400&h=300&fit=crop' }
        ]
    };
    
    return destinations[appState.tripData.intent] || destinations.beach;
}

// Create destination card
function createDestinationCard(destination) {
    const card = document.createElement('div');
    card.className = 'destination-card';
    card.innerHTML = `
        <div class="destination-image">
            <img src="${destination.image}" alt="${destination.name}" loading="lazy">
        </div>
        <div class="destination-info">
            <h3 class="destination-name">${destination.name}</h3>
            <div class="destination-details">
                <div class="detail-item">
                    <i class="fas fa-tag"></i>
                    <span>${destination.type}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-rupee-sign"></i>
                    <span>${destination.budget}</span>
                </div>
                <div class="detail-item">
                    <i class="fas fa-clock"></i>
                    <span>${destination.duration}</span>
                </div>
            </div>
        </div>
    `;
    
    card.addEventListener('click', () => selectDestination(destination));
    return card;
}

// Select destination
function selectDestination(destination) {
    appState.tripData.selectedDestination = destination;
    generateItinerary();
    showScreen('itinerary-screen');
}

// Generate itinerary
function generateItinerary() {
    const timeline = document.getElementById('itinerary-timeline');
    timeline.innerHTML = '';
    
    const days = appState.tripData.duration;
    const destination = appState.tripData.selectedDestination;
    
    for (let i = 1; i <= days; i++) {
        const dayCard = createDayCard(i, destination);
        timeline.appendChild(dayCard);
    }
    
    updateBudgetSummary();
}

// Create day card
function createDayCard(dayNumber, destination) {
    const card = document.createElement('div');
    card.className = 'day-card';
    
    const activities = getDayActivities(dayNumber, destination);
    
    card.innerHTML = `
        <div class="day-header">
            <div class="day-number">${dayNumber}</div>
            <div class="day-title">${getDayTitle(dayNumber)}</div>
        </div>
        <div class="day-activities">
            ${activities.map(activity => `
                <div class="activity">
                    <div class="activity-icon">
                        <i class="fas fa-${activity.icon}"></i>
                    </div>
                    <div class="activity-details">
                        <div class="activity-title">${activity.title}</div>
                        <div class="activity-time">${activity.time}</div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    return card;
}

// Get day title
function getDayTitle(dayNumber) {
    const titles = {
        1: 'Arrival & Local Exploration',
        2: 'Main Experiences',
        3: 'Cultural Immersion',
        4: 'Adventure & Fun',
        5: 'Relaxation & Shopping',
        6: 'Departure'
    };
    return titles[dayNumber] || `Day ${dayNumber}`;
}

// Get day activities
function getDayActivities(dayNumber, destination) {
    const activities = {
        1: [
            { title: 'Airport Transfer', time: '10:00 AM', icon: 'car' },
            { title: 'Hotel Check-in', time: '12:00 PM', icon: 'hotel' },
            { title: 'Local Sightseeing', time: '3:00 PM', icon: 'map-marked-alt' },
            { title: 'Welcome Dinner', time: '7:00 PM', icon: 'utensils' }
        ],
        2: [
            { title: 'Breakfast at Hotel', time: '8:00 AM', icon: 'coffee' },
            { title: 'Main Attraction Visit', time: '10:00 AM', icon: 'landmark' },
            { title: 'Lunch at Local Restaurant', time: '1:00 PM', icon: 'utensils' },
            { title: 'Evening Entertainment', time: '6:00 PM', icon: 'music' }
        ],
        3: [
            { title: 'Morning Activity', time: '9:00 AM', icon: 'hiking' },
            { title: 'Cultural Experience', time: '11:00 AM', icon: 'theater-masks' },
            { title: 'Shopping', time: '3:00 PM', icon: 'shopping-bag' },
            { title: 'Dinner Show', time: '8:00 PM', icon: 'star' }
        ]
    };
    
    return activities[dayNumber] || activities[1];
}

// Update budget summary
function updateBudgetSummary() {
    const budget = appState.tripData.budget;
    const estimatedCost = Math.round(budget * 0.9);
    
    document.getElementById('itinerary-budget').textContent = `₹${budget.toLocaleString('en-IN')}`;
    document.getElementById('itinerary-cost').textContent = `₹${estimatedCost.toLocaleString('en-IN')}`;
}

// Continue to experiences
function continueToExperiences() {
    loadExperiences('restaurants');
    showScreen('experiences-screen');
}

// Load experiences
function loadExperiences(category) {
    const experiences = getExperiencesForCategory(category);
    const container = document.getElementById('experience-list');
    container.innerHTML = '';
    
    experiences.forEach((exp, index) => {
        const card = createExperienceCard(exp);
        container.appendChild(card);
        
        setTimeout(() => {
            card.classList.add('slide-up');
        }, index * 50);
    });
}

// Get experiences for category
function getExperiencesForCategory(category) {
    const experiences = {
        restaurants: [
            { name: 'Beach Side Cafe', type: 'Seafood', rating: 4.5, price: '₹800-1200', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=150&h=150&fit=crop' },
            { name: 'Local Spice Garden', type: 'Traditional', rating: 4.7, price: '₹600-1000', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=150&h=150&fit=crop' },
            { name: 'Rooftop Dining', type: 'Fine Dining', rating: 4.8, price: '₹1500-2500', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=150&h=150&fit=crop' },
            { name: 'Street Food Market', type: 'Local Cuisine', rating: 4.3, price: '₹200-500', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=150&h=150&fit=crop' }
        ],
        events: [
            { name: 'Cultural Festival', type: 'Traditional', rating: 4.6, price: '₹500-1000', image: 'https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=150&h=150&fit=crop' },
            { name: 'Beach Party', type: 'Entertainment', rating: 4.4, price: '₹1000-2000', image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=150&h=150&fit=crop' },
            { name: 'Local Music Night', type: 'Cultural', rating: 4.5, price: '₹300-600', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=150&h=150&fit=crop' },
            { name: 'Food Festival', type: 'Culinary', rating: 4.7, price: '₹400-800', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=150&h=150&fit=crop' }
        ],
        activities: [
            { name: 'Water Sports', type: 'Adventure', rating: 4.8, price: '₹1500-3000', image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=150&h=150&fit=crop' },
            { name: 'Heritage Walk', type: 'Cultural', rating: 4.5, price: '₹500-1000', image: 'https://images.unsplash.com/photo-1524492412937-b28074a5607e?w=150&h=150&fit=crop' },
            { name: 'Spa Treatment', type: 'Wellness', rating: 4.9, price: '₹2000-4000', image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=150&h=150&fit=crop' },
            { name: 'Cooking Class', type: 'Culinary', rating: 4.6, price: '₹800-1500', image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=150&h=150&fit=crop' }
        ]
    };
    
    return experiences[category] || experiences.restaurants;
}

// Create experience card (updated for desktop layout)
function createExperienceCard(experience) {
    const card = document.createElement('div');
    card.className = 'experience-card';
    
    card.innerHTML = `
        <div class="experience-image">
            <img src="${experience.image}" alt="${experience.name}" loading="lazy">
        </div>
        <div class="experience-info">
            <div>
                <div class="experience-name">${experience.name}</div>
                <div class="experience-type">${experience.type}</div>
                <div class="experience-rating">
                    <span class="stars">${getStarRating(experience.rating)}</span>
                    <span>${experience.rating}</span>
                </div>
            </div>
            <div class="experience-actions">
                <div class="experience-price">${experience.price}</div>
                <button class="select-experience-btn" data-experience='${JSON.stringify(experience)}'>
                    Select
                </button>
            </div>
        </div>
    `;
    
    // Add click handler for selection
    const selectBtn = card.querySelector('.select-experience-btn');
    selectBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleExperienceSelection(experience, card, selectBtn);
    });
    
    card.addEventListener('click', () => {
        // Could open modal with more details
        console.log('Experience clicked:', experience);
    });
    
    return card;
}

// Get star rating HTML
function getStarRating(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    let stars = '';
    
    for (let i = 0; i < fullStars; i++) {
        stars += '★';
    }
    if (hasHalfStar) {
        stars += '☆';
    }
    for (let i = stars.length; i < 5; i++) {
        stars += '☆';
    }
    
    return stars;
}

// Toggle experience selection
function toggleExperienceSelection(experience, card, button) {
    const isSelected = card.classList.contains('selected');
    
    if (isSelected) {
        card.classList.remove('selected');
        button.classList.remove('selected');
        button.textContent = 'Select';
        
        // Remove from selected experiences
        appState.tripData.experiences = appState.tripData.experiences.filter(
            exp => exp.name !== experience.name
        );
    } else {
        card.classList.add('selected');
        button.classList.add('selected');
        button.textContent = 'Selected';
        
        // Add to selected experiences
        if (!appState.tripData.experiences.find(exp => exp.name === experience.name)) {
            appState.tripData.experiences.push(experience);
        }
    }
    
    updateSelectedInfo();
}

// Update selected info display
function updateSelectedInfo() {
    const selectedCount = appState.tripData.experiences.length;
    const selectedCountEl = document.querySelector('.selected-count');
    const totalCostEl = document.getElementById('total-cost');
    
    if (selectedCountEl) {
        selectedCountEl.textContent = `${selectedCount} experience${selectedCount !== 1 ? 's' : ''} selected`;
    }
    
    if (totalCostEl) {
        // Calculate total cost (simplified)
        const totalCost = appState.tripData.experiences.reduce((total, exp) => {
            const price = parseInt(exp.price.replace(/[₹,]/g, '').split('-')[0]);
            return total + price;
        }, 0);
        
        totalCostEl.textContent = `Total: ₹${totalCost.toLocaleString('en-IN')}`;
    }
}

// Clear all filters
function clearAllFilters() {
    // Reset budget filter
    document.getElementById('budget-filter-range').value = 2500;
    document.getElementById('budget-filter-value').textContent = '₹2,500';
    
    // Reset rating filters
    document.querySelectorAll('.rating-option input').forEach(checkbox => {
        checkbox.checked = false;
    });
    document.querySelector('.rating-option input[value="4.5"]').checked = true;
    
    // Reset food filters
    document.querySelectorAll('.food-option input').forEach(checkbox => {
        checkbox.checked = false;
    });
    document.querySelector('.food-option input[value="veg"]').checked = true;
    
    // Reload experiences
    const activeCategory = document.querySelector('.category-tab.active').dataset.category;
    loadExperiences(activeCategory);
}

// Apply filters
function applyFilters() {
    const activeCategory = document.querySelector('.category-tab.active').dataset.category;
    loadExperiences(activeCategory);
}

// Select experience
function selectExperience(experience) {
    if (!appState.tripData.experiences.includes(experience)) {
        appState.tripData.experiences.push(experience);
        card.style.background = '#f0f4ff';
    }
}

// Continue to booking
function continueToBooking() {
    updateBookingSummary();
    showScreen('booking-screen');
}

// Update booking summary
function updateBookingSummary() {
    const destination = appState.tripData.selectedDestination;
    const duration = appState.tripData.duration;
    const companions = appState.tripData.companions;
    
    document.getElementById('booking-destination').textContent = destination ? destination.name : 'Goa';
    document.getElementById('booking-duration').textContent = `${duration} Days`;
    document.getElementById('booking-travelers').textContent = `${companions} People`;
    
    // Update price breakdown
    const basePrice = appState.tripData.budget;
    const taxes = Math.round(basePrice * 0.08);
    const total = basePrice + taxes;
    
    document.getElementById('subtotal').textContent = `₹${basePrice.toLocaleString('en-IN')}`;
    document.getElementById('taxes').textContent = `₹${taxes.toLocaleString('en-IN')}`;
    document.getElementById('total').textContent = `₹${total.toLocaleString('en-IN')}`;
}

// Complete booking
function completeBooking() {
    const bookingData = {
        ...appState.tripData,
        bookingId: 'EXP' + Date.now(),
        timestamp: new Date().toISOString()
    };
    
    appState.tripData.booking = bookingData;
    updateConfirmationScreen();
    showScreen('confirmation-screen');
}

// Update confirmation screen
function updateConfirmationScreen() {
    const destination = appState.tripData.selectedDestination;
    const duration = appState.tripData.duration;
    const companions = appState.tripData.companions;
    
    document.getElementById('confirm-destination').textContent = destination ? `${destination.name}, India` : 'Goa, India';
    
    // Calculate dates (simplified)
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + duration);
    
    const options = { month: 'short', day: 'numeric' };
    const dateRange = `${startDate.toLocaleDateString('en-US', options)} - ${endDate.toLocaleDateString('en-US', options)}, ${startDate.getFullYear()}`;
    
    document.getElementById('confirm-dates').textContent = dateRange;
    document.getElementById('confirm-travelers').textContent = `${companions} Adults`;
    
    // Update booking reference
    const bookingRef = document.querySelector('.booking-reference');
    if (bookingRef) {
        bookingRef.textContent = `Booking ID: #EXP${Date.now().toString().slice(-6)}`;
    }
}

// Download itinerary
function downloadItinerary() {
    // Simulate download
    const itineraryData = {
        destination: appState.tripData.selectedDestination,
        duration: appState.tripData.duration,
        experiences: appState.tripData.experiences,
        budget: appState.tripData.budget
    };
    
    const dataStr = JSON.stringify(itineraryData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `experio-itinerary-${Date.now()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
}

// Share trip
function shareTrip() {
    if (navigator.share) {
        navigator.share({
            title: 'My Trip to ' + (appState.tripData.selectedDestination?.name || 'Goa'),
            text: `Check out my ${appState.tripData.duration}-day trip to ${appState.tripData.selectedDestination?.name || 'Goa'} planned with Experio!`,
            url: window.location.href
        });
    } else {
        // Fallback - copy to clipboard
        const shareText = `Check out my ${appState.tripData.duration}-day trip to ${appState.tripData.selectedDestination?.name || 'Goa'} planned with Experio!`;
        navigator.clipboard.writeText(shareText);
        alert('Trip details copied to clipboard!');
    }
}

// Reset app
function resetApp() {
    appState.tripData = {
        intent: '',
        group: '',
        destination: '',
        destinationType: 'flexible',
        budget: 50000,
        duration: 4,
        food: 'veg',
        companions: 2,
        selectedDestination: null,
        itinerary: {},
        experiences: [],
        booking: {}
    };
    
    // Reset form inputs
    document.getElementById('trip-input').value = '';
    document.querySelectorAll('.intent-chip, .group-chip, .destination-btn, .duration-btn, .food-btn').forEach(chip => {
        chip.classList.remove('active');
    });
    
    showScreen('landing-screen');
}

// Utility functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
}

function formatDate(date) {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    }).format(date);
}

// Error handling
window.addEventListener('error', function(e) {
    console.error('App error:', e.error);
    // Could show user-friendly error message here
});

// Performance optimization
let debounceTimer;
function debounce(func, delay) {
    return function() {
        const context = this;
        const args = arguments;
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => func.apply(context, args), delay);
    };
}
