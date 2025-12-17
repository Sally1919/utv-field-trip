/**
 * Swift Post Express - Vanilla JS Frontend Application
 * Fully self-contained. No build steps required.
 */

(function() {
    // --- 1. MOCK DATA ---
    const MOCK_SHIPMENTS = [
      {
        id: 'SPE-GH-8291',
        sender: 'Kwame Mensah',
        recipient: 'Adwoa Fordjour',
        origin: 'Accra, Greater Accra',
        destination: 'Kumasi, Ashanti',
        status: 'In Transit',
        estimatedDelivery: 'Oct 24, 2023',
        weight: '2.5 kg',
        type: 'Standard',
        history: [
          { date: 'Oct 22', time: '08:30 AM', location: 'Accra Hub', status: 'Departed', description: 'Package has left the sorting facility' },
          { date: 'Oct 21', time: '04:15 PM', location: 'Accra Hub', status: 'Processed', description: 'Shipment received at origin facility' },
        ]
      },
      {
        id: 'SPE-GH-1002',
        sender: 'Sarah Osei',
        recipient: 'John Doe',
        origin: 'Tema, Greater Accra',
        destination: 'Takoradi, Western',
        status: 'Delivered',
        estimatedDelivery: 'Oct 20, 2023',
        weight: '1.0 kg',
        type: 'Express',
        history: [
          { date: 'Oct 20', time: '02:00 PM', location: 'Takoradi', status: 'Delivered', description: 'Package delivered to recipient' },
          { date: 'Oct 20', time: '09:00 AM', location: 'Takoradi Hub', status: 'Out for Delivery', description: 'Driver is on the way' },
        ]
      },
      {
        id: 'SPE-GH-3341',
        sender: 'Emmanuel Abban',
        recipient: 'Global Tech Ltd',
        origin: 'Koforidua, Eastern',
        destination: 'Accra, Greater Accra',
        status: 'Pending',
        estimatedDelivery: 'Oct 25, 2023',
        weight: '12 kg',
        type: 'Cargo',
        history: [
          { date: 'Oct 23', time: '10:00 AM', location: 'Koforidua Branch', status: 'Received', description: 'Package received from sender' },
        ]
      }
    ];

    const MOCK_FLEET = [
      { id: 'V-01', type: 'Van', plate: 'GT-221-23', status: 'Active', location: 'Accra Central', driver: 'K. Ofori', fuelLevel: 75 },
      { id: 'V-02', type: 'Bike', plate: 'M-11-23', status: 'Active', location: 'East Legon', driver: 'S. Addo', fuelLevel: 40 },
      { id: 'V-03', type: 'Truck', plate: 'GR-9901-22', status: 'Maintenance', location: 'Tema Workshop', driver: 'N/A', fuelLevel: 0 },
      { id: 'V-04', type: 'Van', plate: 'AS-441-21', status: 'Active', location: 'Kumasi Road', driver: 'E. Boateng', fuelLevel: 60 },
    ];

    const FAQ_ITEMS = [
      { q: "How do I track my package?", a: "Enter your tracking ID (e.g., SPE-GH-XXXX) on the tracking page to see real-time updates." },
      { q: "What are your delivery hours?", a: "We deliver Monday to Saturday, from 8:00 AM to 6:00 PM." },
      { q: "Do you offer international shipping?", a: "Yes, we ship to over 200 countries via our international partners." },
      { q: "How is shipping cost calculated?", a: "Costs are based on package weight, dimensions, and the distance between pickup and drop-off locations." },
    ];


    // --- 2. STATE MANAGEMENT ---
    const state = {
        view: 'home',
        darkMode: localStorage.getItem('theme') === 'dark',
        mobileMenuOpen: false,
        
        // Tracking Page State
        trackingId: '',
        trackingResult: null,
        trackingError: '',

        // Booking Page State
        bookingStep: 1,
        bookingData: {
            weight: 1,
            type: 'Standard',
            senderName: '', senderAddress: '',
            receiverName: '', receiverAddress: ''
        },

        // Support Page State
        faqOpenIndex: 0
    };

    let activeCharts = {};


    // --- 3. CORE LOGIC ---

    // Exposed to Window for HTML OnClick
    const navigate = (view) => {
        setState({ view, mobileMenuOpen: false });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const toggleTheme = () => {
        state.darkMode = !state.darkMode;
        if (state.darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
        renderApp();
    };

    const setState = (updates) => {
        Object.assign(state, updates);
        renderApp();
    };

    // Optimization: DOM Direct Update for Slider (prevents drag lag)
    const updateBookingDisplay = (val) => {
        state.bookingData.weight = parseFloat(val); 
        const weightDisplay = document.getElementById('weight-display');
        const priceDisplay = document.getElementById('price-display');
        
        if(weightDisplay) weightDisplay.innerText = val;
        
        if(priceDisplay) {
            const baseRate = 20;
            const weightRate = state.bookingData.weight * 5;
            const typeMultiplier = state.bookingData.type === 'Express' ? 1.5 : state.bookingData.type === 'Same-Day' ? 2.5 : 1;
            const price = (baseRate + weightRate) * typeMultiplier;
            priceDisplay.innerText = 'GHS ' + price.toFixed(2);
        }
    };


    // --- 4. COMPONENTS (HTML Generators) ---

    const Navigation = () => {
        const navItems = [
            { id: 'home', label: 'Home', icon: 'home' },
            { id: 'tracking', label: 'Track', icon: 'package' },
            { id: 'booking', label: 'Book', icon: 'truck' },
            { id: 'dashboard', label: 'Dashboard', icon: 'user' },
            { id: 'admin', label: 'Admin', icon: 'bar-chart-2' },
            { id: 'support', label: 'Support', icon: 'help-circle' },
        ];

        const activeClass = (id) => state.view === id 
            ? (state.view === 'home' ? 'bg-white/20 text-white backdrop-blur-sm' : 'bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300') 
            : (state.view === 'home' ? 'text-white/80 hover:text-white hover:bg-white/10' : 'text-gray-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-slate-800');

        const logoColor = state.view === 'home' ? 'text-white' : 'text-brand-900 dark:text-white';

        return `
        <nav class="fixed w-full z-50 transition-all duration-300 ${state.view !== 'home' ? 'glass dark:bg-slate-900/90 dark:border-slate-800 shadow-sm border-b border-gray-200/50' : 'bg-transparent border-transparent'}">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex items-center justify-between h-16 md:h-20">
                    <!-- Logo -->
                    <div class="flex items-center cursor-pointer" onclick="navigate('home')">
                        <div class="bg-brand-600 dark:bg-brand-500 text-white p-1.5 rounded-lg mr-2">
                            <i data-lucide="truck" width="20"></i>
                        </div>
                        <span class="text-2xl font-bold tracking-tighter ${logoColor}">
                            Swift<span class="text-accent-500">Post</span>
                        </span>
                    </div>

                    <!-- Desktop Nav -->
                    <div class="hidden md:flex items-center space-x-4">
                        ${navItems.map(item => `
                            <button onclick="navigate('${item.id}')" class="px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${activeClass(item.id)}">
                                <i data-lucide="${item.icon}" width="16"></i> ${item.label}
                            </button>
                        `).join('')}
                        <button onclick="toggleTheme()" class="ml-4 p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors ${logoColor}">
                            <i data-lucide="${state.darkMode ? 'sun' : 'moon'}" width="20"></i>
                        </button>
                    </div>

                    <!-- Mobile Menu Button -->
                    <div class="flex md:hidden items-center gap-4">
                        <button onclick="toggleTheme()" class="p-2 rounded-full ${logoColor}">
                            <i data-lucide="${state.darkMode ? 'sun' : 'moon'}" width="20"></i>
                        </button>
                        <button onclick="setState({mobileMenuOpen: !state.mobileMenuOpen})" class="p-2 rounded-md ${logoColor}">
                            <i data-lucide="${state.mobileMenuOpen ? 'x' : 'menu'}" width="24"></i>
                        </button>
                    </div>
                </div>
            </div>
            
            <!-- Mobile Menu Dropdown -->
            <div class="md:hidden absolute top-16 left-0 w-full glass dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 shadow-xl transition-all duration-300 origin-top ${state.mobileMenuOpen ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-0 pointer-events-none'}">
                <div class="px-2 pt-2 pb-6 space-y-1 sm:px-3">
                    ${navItems.map(item => `
                        <button onclick="navigate('${item.id}')" class="flex items-center w-full text-left px-4 py-3 rounded-xl text-base font-medium transition-colors ${state.view === item.id ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300' : 'text-gray-600 dark:text-slate-400'}">
                            <div class="p-2 rounded-lg mr-3 ${state.view === item.id ? 'bg-brand-100 dark:bg-brand-800' : 'bg-gray-100 dark:bg-slate-800'}">
                                <i data-lucide="${item.icon}" width="18"></i>
                            </div>
                            ${item.label}
                        </button>
                    `).join('')}
                </div>
            </div>
        </nav>
        `;
    };

    const LandingPage = () => `
        <div class="flex flex-col min-h-screen">
            <!-- Hero -->
            <div class="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-brand-900 dark:bg-slate-950 text-white pt-16">
                <div class="absolute inset-0 z-0 opacity-30 bg-[url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-center"></div>
                <div class="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-900/80 to-brand-900/40 dark:from-slate-950 dark:via-slate-900/90 dark:to-slate-900/50 z-0"></div>
                
                <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center md:text-left">
                    <div class="max-w-3xl animate-fade-in-up">
                        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-800/50 dark:bg-slate-800/50 border border-brand-700/50 backdrop-blur-sm mb-6 text-sm text-brand-200">
                            <span class="relative flex h-2 w-2">
                            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-400 opacity-75"></span>
                            <span class="relative inline-flex rounded-full h-2 w-2 bg-accent-500"></span>
                            </span>
                            Now delivering to 14 new regions
                        </div>
                        
                        <h1 class="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
                        Logistics <span class="text-transparent bg-clip-text bg-gradient-to-r from-white to-brand-200">Simplified</span> <br />
                        for <span class="text-accent-500">Swift Delivery</span>
                        </h1>
                        
                        <p class="mt-4 text-lg md:text-xl text-brand-100 dark:text-slate-300 max-w-2xl mb-10 leading-relaxed">
                        The most reliable courier service in Ghana. We connect businesses and individuals with fast, secure, and AI-optimized delivery solutions.
                        </p>
                        
                        <div class="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                        <button onclick="navigate('tracking')" class="group px-8 py-4 bg-accent-600 hover:bg-accent-500 text-white font-bold rounded-xl shadow-lg transform hover:-translate-y-1 transition-all flex items-center justify-center text-lg">
                            Track a Package <i data-lucide="arrow-right" class="ml-2 w-5 h-5"></i>
                        </button>
                        <button onclick="navigate('booking')" class="px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-bold rounded-xl shadow-lg transform hover:-translate-y-1 transition-all text-lg">
                            Book Delivery
                        </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Services -->
            <section class="py-20 bg-gray-50 dark:bg-slate-900">
                <div class="max-w-7xl mx-auto px-4 text-center">
                    <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-12">Our Services</h2>
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        ${[
                            {title: 'International', icon: 'globe', desc: 'Shipping to 200+ countries.'},
                            {title: 'Same-Day', icon: 'clock', desc: 'Urgent delivery in Accra.'},
                            {title: 'Secure Cargo', icon: 'shield-check', desc: 'Insured transportation.'},
                            {title: 'E-commerce', icon: 'box', desc: 'Business fulfillment services.'}
                        ].map((s, i) => `
                            <div class="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all border border-gray-100 dark:border-slate-700 text-left animate-fade-in-up" style="animation-delay: ${i*0.1}s">
                                <div class="h-14 w-14 bg-brand-50 dark:bg-slate-700 rounded-xl flex items-center justify-center mb-6 text-brand-600 dark:text-brand-400">
                                    <i data-lucide="${s.icon}" width="24"></i>
                                </div>
                                <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">${s.title}</h3>
                                <p class="text-gray-500 dark:text-slate-400 text-sm">${s.desc}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </section>
        </div>
    `;

    const TrackingPage = () => `
        <div class="pt-24 pb-12 px-4 max-w-7xl mx-auto min-h-screen">
            <div class="text-center mb-12 animate-fade-in-up">
                <h2 class="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl">Track Your Package</h2>
            </div>
            
            <div class="max-w-xl mx-auto mb-16 animate-fade-in-up">
                <form onsubmit="return false;" class="relative flex items-center">
                    <input id="tracking-input" type="text" value="${state.trackingId}" placeholder="e.g., SPE-GH-8291" oninput="state.trackingId = this.value" class="w-full px-6 py-4 rounded-full border-2 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:outline-none focus:border-brand-500 shadow-sm text-lg">
                    <button type="button" id="track-btn" class="absolute right-2 bg-brand-600 text-white p-3 rounded-full hover:bg-brand-700 shadow-md">
                        <i data-lucide="search" width="24"></i>
                    </button>
                </form>
                ${state.trackingError ? `<div class="mt-4 text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-900/30">${state.trackingError}</div>` : ''}
            </div>

            ${state.trackingResult ? `
                <div class="glass dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-slate-700 animate-fade-in-up">
                    <div class="bg-brand-900 dark:bg-slate-900 px-6 py-6 text-white flex justify-between items-center">
                        <div>
                            <p class="text-brand-300 text-xs font-bold uppercase">Tracking Number</p>
                            <h3 class="text-2xl font-mono font-bold">${state.trackingResult.id}</h3>
                        </div>
                        <span class="bg-blue-500 px-4 py-1.5 rounded-full text-sm font-bold">${state.trackingResult.status}</span>
                    </div>
                    <div class="p-8">
                        <div class="flex flex-col md:flex-row justify-between items-center bg-gray-50 dark:bg-slate-700/30 p-6 rounded-xl border border-gray-100 dark:border-slate-700 mb-8">
                            <div class="text-center md:text-left">
                                <p class="text-xs text-gray-500 dark:text-slate-400 uppercase">Origin</p>
                                <p class="font-bold text-gray-900 dark:text-white text-lg">${state.trackingResult.origin}</p>
                            </div>
                            <div class="flex-1 border-t-2 border-dashed border-gray-300 dark:border-slate-600 mx-8 hidden md:block relative">
                                <div class="absolute -top-3 left-1/2 -translate-x-1/2 text-gray-400 dark:text-slate-500 bg-gray-50 dark:bg-slate-800 px-2">
                                    <i data-lucide="truck" width="20"></i>
                                </div>
                            </div>
                            <div class="text-center md:text-right mt-4 md:mt-0">
                                <p class="text-xs text-gray-500 dark:text-slate-400 uppercase">Destination</p>
                                <p class="font-bold text-gray-900 dark:text-white text-lg">${state.trackingResult.destination}</p>
                            </div>
                        </div>

                        <div class="space-y-8 border-l-2 border-gray-200 dark:border-slate-700 ml-4 pl-8">
                            ${state.trackingResult.history.map((event, index) => `
                                <div class="relative">
                                    <div class="absolute -left-[41px] h-6 w-6 rounded-full border-4 border-white dark:border-slate-800 ${index === 0 ? 'bg-brand-600 ring-4 ring-brand-100 dark:ring-brand-900/30' : 'bg-gray-300 dark:bg-slate-600'}"></div>
                                    <div class="bg-white dark:bg-slate-800 p-4 rounded-xl border border-gray-100 dark:border-slate-700 shadow-sm">
                                        <div class="flex justify-between mb-2">
                                            <h4 class="font-bold text-gray-900 dark:text-white">${event.status}</h4>
                                            <span class="text-xs text-gray-500 dark:text-slate-400 font-mono">${event.date} • ${event.time}</span>
                                        </div>
                                        <p class="text-sm text-gray-600 dark:text-slate-300">${event.description}</p>
                                        <p class="text-xs text-brand-600 dark:text-brand-400 mt-2 flex items-center"><i data-lucide="map-pin" width="12" class="mr-1"></i> ${event.location}</p>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            ` : ''}
        </div>
    `;

    const DashboardPage = () => `
        <div class="pt-24 pb-12 px-4 max-w-7xl mx-auto min-h-screen">
            <div class="mb-8 flex justify-between items-end animate-fade-in-up">
                <div>
                    <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
                    <p class="text-gray-500 dark:text-slate-400">Welcome back, Kwame.</p>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 animate-fade-in-up">
                ${[
                    {title: 'Total Shipments', val: '24', icon: 'package', color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'},
                    {title: 'In Transit', val: '3', icon: 'truck', color: 'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'},
                    {title: 'Delivered', val: '18', icon: 'check-square', color: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'},
                    {title: 'Exceptions', val: '1', icon: 'alert-circle', color: 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400'}
                ].map(stat => `
                    <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6 flex justify-between items-center">
                        <div>
                            <p class="text-xs font-medium text-gray-500 dark:text-slate-400 uppercase">${stat.title}</p>
                            <p class="text-2xl font-bold text-gray-900 dark:text-white mt-1">${stat.val}</p>
                        </div>
                        <div class="p-3 rounded-xl ${stat.color}">
                            <i data-lucide="${stat.icon}" width="24"></i>
                        </div>
                    </div>
                `).join('')}
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in-up" style="animation-delay: 0.1s">
                <div class="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                    <div class="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h3 class="font-bold text-lg text-gray-900 dark:text-white">Recent Deliveries</h3>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left text-sm">
                            <thead class="bg-gray-50 dark:bg-slate-700/50 text-gray-500 dark:text-slate-400 uppercase text-xs">
                                <tr>
                                    <th class="px-6 py-4">ID</th>
                                    <th class="px-6 py-4">Destination</th>
                                    <th class="px-6 py-4">Status</th>
                                    <th class="px-6 py-4 text-right">Date</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-50 dark:divide-slate-700">
                                ${MOCK_SHIPMENTS.map(s => `
                                    <tr class="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                        <td class="px-6 py-4 font-mono text-brand-600 dark:text-brand-400">${s.id}</td>
                                        <td class="px-6 py-4 text-gray-900 dark:text-white">${s.destination}</td>
                                        <td class="px-6 py-4">
                                            <span class="px-2 py-1 rounded-full text-xs font-bold ${s.status === 'Delivered' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'}">
                                                ${s.status}
                                            </span>
                                        </td>
                                        <td class="px-6 py-4 text-right text-gray-500 dark:text-slate-400">${s.estimatedDelivery}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
                    <h3 class="font-bold text-lg text-gray-900 dark:text-white mb-6">Activity Overview</h3>
                    <canvas id="dashboardChart" height="250"></canvas>
                </div>
            </div>
        </div>
    `;

    const BookingPage = () => {
        // Initial Price Calculation logic repeated for initial HTML string
        const baseRate = 20;
        const weightRate = state.bookingData.weight * 5;
        const typeMultiplier = state.bookingData.type === 'Express' ? 1.5 : state.bookingData.type === 'Same-Day' ? 2.5 : 1;
        const price = (baseRate + weightRate) * typeMultiplier;

        return `
        <div class="pt-24 pb-12 px-4 max-w-7xl mx-auto min-h-screen flex items-center justify-center">
            <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-5xl overflow-hidden flex flex-col md:flex-row border border-gray-100 dark:border-slate-700 animate-fade-in-up">
                <!-- Sidebar -->
                <div class="bg-brand-900 dark:bg-slate-900 text-white p-10 md:w-1/3 flex flex-col justify-between relative overflow-hidden">
                    <div class="relative z-10">
                        <h2 class="text-3xl font-bold mb-2">Book Delivery</h2>
                        <p class="text-brand-200">Step ${state.bookingStep} of 3</p>
                        
                        <div class="mt-12 space-y-6">
                            ${['Details', 'Service', 'Confirm'].map((label, idx) => `
                                <div class="flex items-center gap-4 ${state.bookingStep > idx ? 'opacity-100' : 'opacity-40'}">
                                    <div class="w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-sm ${state.bookingStep > idx+1 ? 'bg-accent-500 border-accent-500' : 'border-white'}">
                                        ${state.bookingStep > idx+1 ? '<i data-lucide="check" width="14"></i>' : idx+1}
                                    </div>
                                    <span class="font-medium">${label}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <!-- Form Area -->
                <div class="p-10 md:w-2/3">
                    ${state.bookingStep === 1 ? `
                        <div class="space-y-6 animate-fade-in">
                            <h3 class="text-xl font-bold text-gray-900 dark:text-white">Sender & Receiver</h3>
                            <div class="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-xl border border-gray-100 dark:border-slate-700">
                                <input type="text" placeholder="Sender Name" class="w-full p-3 mb-3 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 dark:text-white" oninput="state.bookingData.senderName = this.value" value="${state.bookingData.senderName}">
                                <input type="text" placeholder="Pickup Address" class="w-full p-3 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 dark:text-white" oninput="state.bookingData.senderAddress = this.value" value="${state.bookingData.senderAddress}">
                            </div>
                            <div class="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-xl border border-gray-100 dark:border-slate-700">
                                <input type="text" placeholder="Receiver Name" class="w-full p-3 mb-3 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 dark:text-white" oninput="state.bookingData.receiverName = this.value" value="${state.bookingData.receiverName}">
                                <input type="text" placeholder="Destination Address" class="w-full p-3 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 dark:text-white" oninput="state.bookingData.receiverAddress = this.value" value="${state.bookingData.receiverAddress}">
                            </div>
                            <div class="flex justify-end">
                                <button onclick="setState({bookingStep: 2})" class="bg-brand-900 dark:bg-brand-700 text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-800 transition-colors flex items-center">
                                    Next Step <i data-lucide="arrow-right" width="16" class="ml-2"></i>
                                </button>
                            </div>
                        </div>
                    ` : state.bookingStep === 2 ? `
                        <div class="space-y-6 animate-fade-in">
                            <h3 class="text-xl font-bold text-gray-900 dark:text-white">Service Options</h3>
                            <div>
                                <label class="block mb-2 text-sm font-bold text-gray-700 dark:text-slate-300">Weight: <span id="weight-display">${state.bookingData.weight}</span> kg</label>
                                <!-- Optimization: oninput updates DOM only (fast), onchange updates state (re-render) -->
                                <input type="range" min="1" max="50" value="${state.bookingData.weight}" class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" 
                                    oninput="updateBookingDisplay(this.value)" 
                                    onchange="setState({bookingData: {...state.bookingData, weight: parseFloat(this.value)}})">
                            </div>
                            
                            <div class="grid grid-cols-2 gap-4">
                                ${['Standard', 'Express'].map(type => `
                                    <div onclick="state.bookingData.type = '${type}'; renderApp()" class="cursor-pointer p-4 rounded-xl border-2 transition-all ${state.bookingData.type === type ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-100 dark:border-slate-700'}">
                                        <span class="font-bold text-gray-900 dark:text-white">${type}</span>
                                    </div>
                                `).join('')}
                            </div>

                            <div class="bg-brand-50 dark:bg-slate-700/30 p-6 rounded-xl mt-4">
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-900 dark:text-white font-bold">Total Estimate</span>
                                    <span id="price-display" class="text-3xl font-extrabold text-brand-600 dark:text-brand-400">GHS ${price.toFixed(2)}</span>
                                </div>
                            </div>

                            <div class="flex justify-between mt-8">
                                <button onclick="setState({bookingStep: 1})" class="text-gray-500 font-bold px-4">Back</button>
                                <button onclick="setState({bookingStep: 3})" class="bg-brand-900 dark:bg-brand-700 text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-800 transition-colors flex items-center">
                                    Pay Now <i data-lucide="credit-card" width="16" class="ml-2"></i>
                                </button>
                            </div>
                        </div>
                    ` : `
                        <div class="text-center py-10 animate-fade-in">
                            <div class="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                                <i data-lucide="check" class="text-green-600 dark:text-green-400" width="40"></i>
                            </div>
                            <h3 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">Booking Confirmed!</h3>
                            <p class="text-gray-500 dark:text-slate-400 mb-8">Your rider is on the way.</p>
                            <button onclick="navigate('home')" class="bg-brand-600 text-white px-8 py-3 rounded-xl font-bold">Return Home</button>
                        </div>
                    `}
                </div>
            </div>
        </div>
        `;
    };

    const AdminPage = () => `
        <div class="pt-24 pb-12 px-4 max-w-7xl mx-auto min-h-screen">
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-8">Operations Command Center</h1>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div class="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
                    <p class="text-xs uppercase text-gray-500 dark:text-slate-400 font-bold">Active Fleet</p>
                    <p class="text-3xl font-bold text-gray-900 dark:text-white mt-2">14<span class="text-lg text-gray-400 font-normal">/18</span></p>
                </div>
                <div class="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
                    <p class="text-xs uppercase text-gray-500 dark:text-slate-400 font-bold">Route Efficiency</p>
                    <p class="text-3xl font-bold text-gray-900 dark:text-white mt-2">89%</p>
                </div>
                <div class="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
                    <p class="text-xs uppercase text-gray-500 dark:text-slate-400 font-bold">Maintenance</p>
                    <p class="text-3xl font-bold text-gray-900 dark:text-white mt-2">3</p>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div class="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
                    <div class="p-6 border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-700/20">
                        <h3 class="font-bold text-gray-900 dark:text-white">Live Fleet Status</h3>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left text-sm">
                            <thead class="bg-gray-50 dark:bg-slate-700/50 text-gray-500 dark:text-slate-400 uppercase text-xs">
                                <tr>
                                    <th class="px-6 py-4">Vehicle</th>
                                    <th class="px-6 py-4">Location</th>
                                    <th class="px-6 py-4">Status</th>
                                    <th class="px-6 py-4">Fuel</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-50 dark:divide-slate-700">
                                ${MOCK_FLEET.map(v => `
                                    <tr class="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                        <td class="px-6 py-4 font-medium text-gray-900 dark:text-white">${v.plate} <span class="text-gray-400 font-normal">(${v.type})</span></td>
                                        <td class="px-6 py-4 text-gray-600 dark:text-slate-300">${v.location}</td>
                                        <td class="px-6 py-4">
                                            <span class="px-2 py-1 rounded-full text-xs font-bold ${v.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">${v.status}</span>
                                        </td>
                                        <td class="px-6 py-4">
                                            <div class="w-16 h-2 bg-gray-200 dark:bg-slate-600 rounded-full overflow-hidden">
                                                <div class="h-full ${v.fuelLevel > 50 ? 'bg-green-500' : 'bg-red-500'}" style="width: ${v.fuelLevel}%"></div>
                                            </div>
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 p-6">
                    <h3 class="font-bold text-gray-900 dark:text-white mb-6">Efficiency</h3>
                    <canvas id="adminChart" height="250"></canvas>
                </div>
            </div>
        </div>
    `;

    const SupportPage = () => `
        <div class="pt-24 pb-12 px-4 max-w-7xl mx-auto min-h-screen">
            <div class="text-center mb-16 animate-fade-in-up">
                <h1 class="text-3xl font-extrabold text-gray-900 dark:text-white">Help Center</h1>
                <p class="mt-4 text-lg text-gray-500 dark:text-slate-400">Common questions and support contacts.</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div class="space-y-6">
                    <div class="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-4">
                        <div class="p-3 bg-brand-50 dark:bg-brand-900/20 rounded-full text-brand-600">
                            <i data-lucide="phone" width="24"></i>
                        </div>
                        <div>
                            <h3 class="font-bold text-gray-900 dark:text-white">Call Us</h3>
                            <p class="text-sm text-gray-500 dark:text-slate-400">030 200 1122</p>
                        </div>
                    </div>
                    <div class="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center gap-4">
                        <div class="p-3 bg-brand-50 dark:bg-brand-900/20 rounded-full text-brand-600">
                            <i data-lucide="mail" width="24"></i>
                        </div>
                        <div>
                            <h3 class="font-bold text-gray-900 dark:text-white">Email</h3>
                            <p class="text-sm text-gray-500 dark:text-slate-400">support@swiftpost.com.gh</p>
                        </div>
                    </div>
                </div>

                <div class="space-y-4">
                    ${FAQ_ITEMS.map((item, i) => `
                        <div class="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-slate-700 overflow-hidden">
                            <button onclick="setState({faqOpenIndex: ${state.faqOpenIndex === i ? null : i}})" class="w-full px-6 py-4 text-left flex justify-between items-center bg-gray-50/50 dark:bg-slate-700/30">
                                <span class="font-medium text-gray-900 dark:text-white">${item.q}</span>
                                <i data-lucide="${state.faqOpenIndex === i ? 'chevron-up' : 'chevron-down'}" class="text-gray-500"></i>
                            </button>
                            ${state.faqOpenIndex === i ? `<div class="px-6 py-4 text-sm text-gray-600 dark:text-slate-300 border-t border-gray-100 dark:border-slate-700">${item.a}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    const Footer = () => `
        <footer class="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 py-12 mt-auto">
            <div class="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500 dark:text-slate-400">
                <p>&copy; 2023 Swift Post Express. Built with Vanilla JS & Tailwind.</p>
            </div>
        </footer>
    `;


    // --- 5. RENDER LOGIC ---

    const getPageContent = () => {
        switch (state.view) {
            case 'home': return LandingPage();
            case 'tracking': return TrackingPage();
            case 'dashboard': return DashboardPage();
            case 'booking': return BookingPage();
            case 'admin': return AdminPage();
            case 'support': return SupportPage();
            default: return LandingPage();
        }
    };

    const destroyCharts = () => {
        Object.values(activeCharts).forEach(chart => {
            if(chart && typeof chart.destroy === 'function') {
                chart.destroy();
            }
        });
        activeCharts = {};
    };

    const initCharts = () => {
        if (typeof Chart === 'undefined') return;

        if (state.view === 'dashboard') {
            const ctx = document.getElementById('dashboardChart');
            if (ctx) {
                activeCharts.dashboard = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                        datasets: [{
                            label: 'Shipments',
                            data: [4, 3, 7, 2, 6, 5, 4],
                            borderColor: '#0ea5e9',
                            backgroundColor: 'rgba(14, 165, 233, 0.1)',
                            fill: true,
                            tension: 0.4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: {
                            y: { grid: { color: state.darkMode ? '#334155' : '#f1f5f9' }, ticks: { color: '#94a3b8' } },
                            x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
                        }
                    }
                });
            }
        }

        if (state.view === 'admin') {
            const ctx = document.getElementById('adminChart');
            if (ctx) {
                activeCharts.admin = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: ['Route A', 'Route B', 'Route C', 'Route D'],
                        datasets: [{
                            label: 'Efficiency',
                            data: [85, 65, 92, 45],
                            backgroundColor: ['#22c55e', '#f97316', '#22c55e', '#ef4444'],
                            borderRadius: 4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: {
                            y: { grid: { color: state.darkMode ? '#334155' : '#f1f5f9' }, ticks: { color: '#94a3b8' } },
                            x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
                        }
                    }
                });
            }
        }
    };

    const renderApp = () => {
        // 1. Clean up old charts before wiping DOM
        destroyCharts();

        // 2. Render HTML
        const root = document.getElementById('root');
        if (!root) return;
        
        root.innerHTML = `
            ${Navigation()}
            <main class="animate-fade-in">${getPageContent()}</main>
            ${Footer()}
        `;
        
        // 3. Initialize Icons
        if (window.lucide) {
            window.lucide.createIcons();
        }
        
        // 4. Bind specific event listeners (Form Submissions)
        const trackBtn = document.getElementById('track-btn');
        if(trackBtn) {
            trackBtn.onclick = (e) => {
                 e.preventDefault();
                 const input = document.getElementById('tracking-input').value;
                 const result = MOCK_SHIPMENTS.find(s => s.id.toLowerCase() === input.toLowerCase());
                 setState({
                     trackingId: input,
                     trackingResult: result || null,
                     trackingError: result ? '' : 'Tracking ID not found.'
                 });
            }
        }

        // 5. Initialize Charts
        initCharts();
    };


    // --- 6. INITIALIZATION & EXPORTS ---
    
    // Expose necessary functions globally for inline HTML event handlers (onclick="...")
    window.navigate = navigate;
    window.toggleTheme = toggleTheme;
    window.setState = setState;
    window.state = state;
    window.updateBookingDisplay = updateBookingDisplay;

    // Boot the app
    document.addEventListener('DOMContentLoaded', () => {
        if(state.darkMode) document.documentElement.classList.add('dark');
        renderApp();
    });

})();
