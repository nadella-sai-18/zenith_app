const { useState, useEffect, useRef, createContext, useContext } = React;

// ---------------------------------------------------------
// Global App Context for AI State & References
// ---------------------------------------------------------
const AppContext = createContext();

const AppProvider = ({ children }) => {
    const [cars, setCars] = useState([]);
    const [filteredCars, setFilteredCars] = useState([]);
    const [comparedCars, setComparedCars] = useState([]);
    const [highlightedCarId, setHighlightedCarId] = useState(null);
    
    // Localization State
    const [currency, setCurrency] = useState({ code: 'INR', symbol: '₹', rate: 1, locale: 'en-IN' });
    
    // Smooth scrolling DOM Refs
    const sectionRefs = {
        hero: useRef(null),
        listing: useRef(null),
        features: useRef(null),
        comparison: useRef(null),
        booking: useRef(null),
        contact: useRef(null)
    };
    
    // Booking Form State driven by user OR AI
    const [bookingData, setBookingData] = useState({ 
        firstName: '', 
        lastName: '', 
        email: '', 
        phone: '', 
        zipCode: '', 
        city: '', 
        date: '' 
    });
    
    const [loading, setLoading] = useState(true);

    // --- BUNDLED DATA (Enables serverless/offline mode) ---
    const CARS_INVENTORY = [
      {"id": "zenith-voyager","name": "Zenith Voyager","type": "Full-Size SUV","price": 3850000,"seats": 7,"range": 580,"topSpeed": 200,"acceleration": 6.8,"image": "./assets/images/voyager.png","features": ["All-Wheel Drive", "Air Suspension", "Captain Seats", "Level 2 ADAS", "Heads-Up Display"]},
      {"id": "zenith-safari","name": "Zenith Safari","type": "Premium SUV","price": 2450000,"seats": 7,"range": 520,"topSpeed": 180,"acceleration": 7.5,"image": "./assets/images/model_x.png","features": ["Panoramic Sunroof", "Ventilated Front Seats", "360-Degree Camera", "JBL Premium Audio", "6 Airbags Standard"]},
      {"id": "zenith-aura","name": "Zenith Aura","type": "Premium Sedan","price": 1920000,"seats": 5,"range": 500,"topSpeed": 200,"acceleration": 6.9,"image": "./assets/images/model_s.png","features": ["Electric Driver Seat", "Cooled Glovebox", "Premium Sony Sound", "Smart Key Access", "Rear AC Vents"]},
      {"id": "zenith-cruiser","name": "Zenith Cruiser","type": "Mid-Size SUV","price": 1850000,"seats": 5,"range": 450,"topSpeed": 175,"acceleration": 8.5,"image": "./assets/images/model_y.png","features": ["Air Purifier", "Connected Car Tech", "10.25-inch Touchscreen", "Tire Pressure Monitor", "Drive Modes"]},
      {"id": "zenith-city","name": "Zenith City","type": "Executive Sedan","price": 1580000,"seats": 5,"range": 480,"topSpeed": 190,"acceleration": 8.2,"image": "./assets/images/model_3.png","features": ["Lane Keep Assist", "Wireless Apple CarPlay", "Leather Upholstery", "Ambient Lighting", "Digital Cluster"]},
      {"id": "zenith-nexus","name": "Zenith Nexus","type": "Compact SUV","price": 1250000,"seats": 5,"range": 350,"topSpeed": 160,"acceleration": 9.5,"image": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=1000","features": ["Projector Headlamps", "Keyless Entry", "Rear Parking Camera", "Dual Airbags", "Cruise Control"]}
    ];

    useEffect(() => {
        // Initialize from bundled data immediately to ensure the app opens without a server
        setCars(CARS_INVENTORY);
        setFilteredCars(CARS_INVENTORY);
        setComparedCars(CARS_INVENTORY);
        
        // Optional: Re-fetch if a server is eventually available
        fetch('./data/cars.json')
            .then(res => res.json())
            .then(data => {
                setCars(data);
                setFilteredCars(data);
                setComparedCars(data);
            })
            .catch(() => console.log("Running in Serverless mode."));

        setTimeout(() => setLoading(false), 800);
    }, []);

    // Format price Helper
    const formatPrice = (p) => {
        const converted = p * currency.rate;
        return `${currency.symbol}${converted.toLocaleString(currency.locale)}`;
    };

    // Orchestrator: Maps AI JSON actions to React State / Refs
    const executeAIAction = (action, data) => {
        if (!action || action === 'none') return;
        
        // Remove active highlights whenever a new global orchestration happens
        setHighlightedCarId(null);

        setTimeout(() => {
            if (action === "filter_cars") {
                let filtered = cars;
                if (data.type) {
                    filtered = filtered.filter(c => c.type.toLowerCase().includes(data.type.toLowerCase()));
                }
                if (data.maxPrice) {
                    // Convert maxPrice to base currency (INR) if the user is in a different currency
                    const normalizedPrice = data.maxPrice / currency.rate;
                    filtered = filtered.filter(c => c.price <= normalizedPrice);
                }
                if (filtered.length === 0) filtered = cars; // Reset if AI over-filtered
                
                setFilteredCars(filtered);
                sectionRefs.listing.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } 
            else if (action === "compare_cars") {
                if (data.cars && data.cars.length > 0) {
                    const matched = cars.filter(c => data.cars.some(d => d.toLowerCase() === c.name.toLowerCase() || d.toLowerCase() === c.id.toLowerCase()));
                    if (matched.length > 0) setComparedCars(matched);
                }
                sectionRefs.comparison.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } 
            else if (action === "scroll_section") {
                if (data.section_id && sectionRefs[data.section_id]?.current) {
                    sectionRefs[data.section_id].current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            } 
            else if (action === "fill_booking_form") {
                setBookingData(prev => ({ ...prev, ...data }));
                sectionRefs.booking.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            else if (action === "change_currency") {
                if (data.currency === "USD") setCurrency({ code: 'USD', symbol: '$', rate: 0.012, locale: 'en-US' });
                else if (data.currency === "EUR") setCurrency({ code: 'EUR', symbol: '€', rate: 0.011, locale: 'de-DE' });
                else setCurrency({ code: 'INR', symbol: '₹', rate: 1, locale: 'en-IN' });
            }
            else if (action === "highlight_car") {
                if (data.car_id) {
                    const match = cars.find(c => c.id.toLowerCase() === data.car_id.toLowerCase() || c.name.toLowerCase().includes(data.car_id.toLowerCase()));
                    if (match) {
                        setFilteredCars(cars); // Show all so highlight visually stands out vs peers
                        setHighlightedCarId(match.id);
                        sectionRefs.listing.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        
                        // Automatically fade the persistent glow out after 6 seconds of user reading
                        setTimeout(() => setHighlightedCarId(null), 6000);
                    }
                }
            }
        }, 150); // slight delay allowing UI state to build nodes before scrolling
    };

    return (
        <AppContext.Provider value={{ cars, filteredCars, comparedCars, bookingData, setBookingData, loading, executeAIAction, sectionRefs, highlightedCarId, currency, formatPrice }}>
            {children}
        </AppContext.Provider>
    );
};


// ---------------------------------------------------------
// UI Components
// ---------------------------------------------------------

const Navbar = () => {
    const { sectionRefs } = useContext(AppContext);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navScroll = (e, refKey) => {
        e.preventDefault();
        sectionRefs[refKey]?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
      <nav className={`fixed w-full z-50 flex justify-between items-center px-8 py-5 transition-all duration-300 ${scrolled ? 'bg-black/90 backdrop-blur-md border-b border-zinc-900 shadow-[0_10px_30px_rgba(0,0,0,0.8)]' : 'bg-transparent'}`}>
        <div className="text-2xl font-bold tracking-[0.25em] text-white">ZENITH</div>
        <div className="hidden md:flex gap-8 text-sm font-medium tracking-wide">
          <a href="#" onClick={(e) => navScroll(e, 'hero')} className="hover:text-zinc-300 transition-colors">Vehicles</a>
          <a href="#" onClick={(e) => navScroll(e, 'features')} className="hover:text-zinc-300 transition-colors">Energy</a>
          <a href="#" onClick={(e) => navScroll(e, 'comparison')} className="hover:text-zinc-300 transition-colors">Specs</a>
          <a href="#" onClick={(e) => navScroll(e, 'contact')} className="hover:text-zinc-300 transition-colors">Discover</a>
        </div>
        <div>
          <a href="#" onClick={(e) => navScroll(e, 'booking')} className="border border-white/30 backdrop-blur-sm px-6 py-2.5 hover:bg-white hover:text-black hover:border-white transition-all duration-300 text-sm tracking-wide rounded-sm font-medium">Test Drive</a>
        </div>
      </nav>
    );
};

const Hero = () => {
    const { sectionRefs } = useContext(AppContext);
    
    return (
        <section ref={sectionRefs.hero} id="hero" className="relative h-screen flex flex-col items-center justify-center bg-black overflow-hidden relative">
            <div className="absolute inset-0 bg-cover bg-center md:bg-top opacity-60 scale-105 transition-transform duration-1000 ease-out" style={{ backgroundImage: "url('./assets/images/hero.png')" }}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black"></div>
            
            <div className="relative z-10 flex flex-col items-center text-center mt-32 w-full animate-fade-in-up">
                <h1 className="text-5xl md:text-7xl font-semibold tracking-tight mb-4 drop-shadow-2xl">Experience Tomorrow</h1>
                <p className="text-lg md:text-xl text-zinc-300 mb-10 max-w-lg tracking-wide font-light drop-shadow-lg">The absolute pinnacle of performance, safety, and electric innovation.</p>
            </div>
            
            <div className="absolute bottom-20 z-10 flex flex-col md:flex-row gap-6 w-full justify-center px-8">
                <button onClick={() => sectionRefs.listing.current?.scrollIntoView({ behavior: 'smooth' })} className="bg-white/90 backdrop-blur text-black w-full md:w-64 py-3.5 text-center rounded-sm text-sm font-medium hover:bg-white transition-colors duration-300 shadow-xl">View Inventory</button>
                <button onClick={() => sectionRefs.booking.current?.scrollIntoView({ behavior: 'smooth' })} className="bg-black/50 backdrop-blur-md border border-zinc-500 w-full md:w-64 py-3.5 text-center text-white rounded-sm text-sm font-medium hover:bg-white/10 hover:border-white transition-colors duration-300 shadow-xl">Custom Order</button>
            </div>
            
            <div className="absolute bottom-8 z-10 text-zinc-400 animate-bounce">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
        </section>
    );
};

const CarListing = () => {
    const { filteredCars, sectionRefs, highlightedCarId, formatPrice } = useContext(AppContext);
    
    return (
        <section ref={sectionRefs.listing} id="listing" className="py-32 px-8 bg-black">
            <div className="max-w-7xl mx-auto">
                <h2 className="text-4xl font-medium mb-16 text-center tracking-wide">Select Your Zenith</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
                    {filteredCars.map(car => (
                        <div 
                            key={car.id} 
                            className={`group relative bg-zinc-900 border overflow-hidden rounded-xl cursor-pointer transition-all duration-700 
                            ${car.id === highlightedCarId 
                                ? 'ring-2 ring-white/90 highlight-glow scale-[1.02] z-10 border-transparent' 
                                : 'border-zinc-800 hover:shadow-[0_0_40px_rgba(255,255,255,0.05)] hover:border-zinc-700'}`}
                        >
                            <div className="h-72 overflow-hidden bg-black/50 relative">
                                <img src={car.image} alt={car.name} className={`w-full h-full object-cover object-center transition-transform duration-1000 ${car.id === highlightedCarId ? 'scale-110 opacity-100' : 'group-hover:scale-105 opacity-90 group-hover:opacity-100'}`} />
                                {car.id === highlightedCarId && (
                                    <div className="absolute top-4 left-4 bg-white/20 backdrop-blur border border-white/40 text-white text-xs px-3 py-1 rounded-sm uppercase tracking-widest animate-fade-in">
                                        AI Highlighted Match
                                    </div>
                                )}
                            </div>
                            <div className="p-8 relative">
                                <h3 className="text-3xl font-semibold tracking-tight">{car.name}</h3>
                                <p className="text-zinc-400 mb-8 font-medium tracking-wide">{car.type}</p>
                                <div className="flex justify-between items-center border-t border-zinc-800 pt-6">
                                    <div>
                                        <p className="text-xs text-zinc-500 uppercase tracking-widest mb-1">Starting at</p>
                                        <p className="text-xl font-medium">{formatPrice(car.price)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-zinc-500 uppercase tracking-widest mb-1">Max Range</p>
                                        <p className="text-xl font-medium">{car.range} mi</p>
                                    </div>
                                    <button onClick={() => sectionRefs.booking.current?.scrollIntoView({ behavior: 'smooth' })} className="opacity-0 group-hover:opacity-100 absolute bottom-8 right-8 bg-white text-black px-6 py-2 rounded-sm text-sm font-medium transition-opacity duration-300 hover:bg-zinc-200">Order →</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

const Features = () => {
    const { sectionRefs } = useContext(AppContext);
    
    return (
        <section ref={sectionRefs.features} id="features" className="py-32 bg-[#0a0a0a] border-y border-zinc-900 px-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-zinc-800/10 rounded-full blur-3xl mix-blend-screen pointer-events-none"></div>
            <div className="max-w-7xl mx-auto text-center relative z-10">
                <h2 className="text-4xl font-medium mb-24 tracking-wide">Designed for Safety & Performance</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
                    <div className="flex flex-col items-center group">
                        <div className="w-20 h-20 rounded-full bg-zinc-900 border border-zinc-800 shadow-xl flex items-center justify-center mb-8 text-3xl group-hover:bg-white group-hover:text-black group-hover:rotate-12 group-hover:scale-110 transition-all duration-500">🛡️</div>
                        <h3 className="text-xl font-semibold mb-4 tracking-wide">5-Star Safety</h3>
                        <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">Engineered from the ground up to be the safest vehicles on the road, with an ultra-high strength steel core architecture.</p>
                    </div>
                    <div className="flex flex-col items-center group">
                        <div className="w-20 h-20 rounded-full bg-zinc-900 border border-zinc-800 shadow-xl flex items-center justify-center mb-8 text-3xl group-hover:bg-white group-hover:text-black group-hover:-rotate-12 group-hover:scale-110 transition-all duration-500">⚡</div>
                        <h3 className="text-xl font-semibold mb-4 tracking-wide">Instant Torque</h3>
                        <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">Dual motor all-wheel drive provides unparalleled traction and instantaneous power delivery in any terrain or weather.</p>
                    </div>
                    <div className="flex flex-col items-center group">
                        <div className="w-20 h-20 rounded-full bg-zinc-900 border border-zinc-800 shadow-xl flex items-center justify-center mb-8 text-3xl group-hover:bg-white group-hover:text-black group-hover:rotate-12 group-hover:scale-110 transition-all duration-500">🧠</div>
                        <h3 className="text-xl font-semibold mb-4 tracking-wide">Advanced AI</h3>
                        <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">Powered by neural network processing and 360-degree cameras to enable full self-driving capabilities and smart summon.</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

const Comparison = () => {
    const { comparedCars, sectionRefs } = useContext(AppContext);
    
    return (
        <section ref={sectionRefs.comparison} id="comparison" className="py-32 bg-black px-8">
            <div className="max-w-5xl mx-auto overflow-x-auto">
                <h2 className="text-4xl font-medium mb-16 text-center tracking-wide">Compare Models</h2>
                <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                        <tr className="border-b border-zinc-800 text-zinc-500 tracking-widest uppercase text-xs">
                            <th className="pb-6 font-medium">Model</th>
                            <th className="pb-6 font-medium">0-60 km/h</th>
                            <th className="pb-6 font-medium">Top Speed</th>
                            <th className="pb-6 font-medium">Range</th>
                            <th className="pb-6 font-medium">Seats</th>
                            <th className="pb-6 font-medium">Drive</th>
                        </tr>
                    </thead>
                    <tbody>
                        {comparedCars.map((car, idx) => (
                            <tr key={idx} className="border-b border-zinc-900/50 hover:bg-zinc-900/40 transition-colors group">
                                <td className="py-8 font-semibold text-xl tracking-tight group-hover:pl-2 transition-all">{car.name}</td>
                                <td className="py-8 text-zinc-300">{car.acceleration} sec</td>
                                <td className="py-8 text-zinc-300">{car.topSpeed} km/h</td>
                                <td className="py-8 text-zinc-300">{car.range} km</td>
                                <td className="py-8 text-zinc-300">{car.seats} Adults</td>
                                <td className="py-8 text-zinc-300">Dual Motor AWD</td>
                            </tr>
                        ))}
                        {comparedCars.length === 0 && (
                            <tr><td colSpan="6" className="py-8 text-center text-zinc-500">No cars matched for comparison.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

const OrderSection = () => {
    const { cars, bookingData, setBookingData, sectionRefs, formatPrice } = useContext(AppContext);
    const [selectedCar, setSelectedCar] = useState(null);
    const [status, setStatus] = useState("idle");

    useEffect(() => {
        if(cars.length > 0 && !selectedCar) setSelectedCar(cars[0].id);
    }, [cars]);

    const currentCar = cars.find(c => c.id === selectedCar);

    const handleSubmit = (e) => {
        e.preventDefault();
        setStatus("submitting");
        setTimeout(() => setStatus("success"), 1500);
    };

    return (
        <section ref={sectionRefs.booking} id="booking" className="py-32 bg-[#050505] px-8 border-t border-zinc-900 relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[1px] bg-gradient-to-r from-transparent via-zinc-500 to-transparent opacity-20"></div>
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20">
                
                {/* Product Selection */}
                <div>
                    <h2 className="text-3xl font-medium mb-10 tracking-wide text-white">Design Yours</h2>
                    <div className="space-y-4 mb-10">
                        {cars.map(car => (
                            <div 
                                key={car.id} 
                                onClick={() => setSelectedCar(car.id)} 
                                className={`p-6 rounded-md cursor-pointer transition-all duration-300 ${selectedCar === car.id ? 'bg-zinc-900 border border-white/50 shadow-[0_0_30px_rgba(255,255,255,0.05)] scale-[1.02]' : 'bg-zinc-900/40 border border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900/80'}`}
                            >
                                <div className="flex justify-between items-center">
                                    <h4 className="text-xl font-semibold tracking-tight">{car.name} <span className="text-zinc-500 font-normal text-sm ml-2 tracking-wide uppercase">{car.type}</span></h4>
                                    <span className="font-medium text-lg">{formatPrice(car.price)}</span>
                                </div>
                                
                                {selectedCar === car.id && (
                                    <div className="mt-6 pt-6 border-t border-zinc-800 animate-fade-in text-sm text-zinc-400">
                                        <p className="text-white mb-3 tracking-wide">Included Features:</p>
                                        <ul className="space-y-2 grid grid-cols-2">
                                            {car.features.map((f, i) => <li key={i} className="flex items-center"><span className="w-1.5 h-1.5 bg-white rounded-full mr-2"></span>{f}</li>)}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Form connected to AppContext state */}
                <div className="bg-zinc-900/30 p-10 rounded-xl border border-zinc-800/50 shadow-2xl backdrop-blur-sm">
                    <h2 className="text-3xl font-medium mb-10 tracking-wide">Schedule Test Drive</h2>
                    {status === 'success' ? (
                        <div className="bg-black border border-white/20 text-white p-12 rounded-lg flex flex-col items-center justify-center text-center h-[500px] animate-fade-in shadow-[0_0_50px_rgba(255,255,255,0.1)]">
                            <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center mb-6">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                            </div>
                            <h3 className="text-2xl font-semibold mb-4 tracking-tight">Request Confirmed</h3>
                            <p className="text-zinc-400 leading-relaxed mb-8 max-w-xs">A Zenith advisor will contact you shortly to finalize your test drive details.</p>
                            <button onClick={() => setStatus("idle")} className="border border-zinc-600 text-sm px-6 py-2 rounded font-medium hover:bg-white hover:text-black hover:border-white transition-all">Book Another Vehicle</button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex flex-col group">
                                    <label className="text-xs text-zinc-400 mb-2 uppercase tracking-wider font-semibold group-focus-within:text-white transition-colors">First Name</label>
                                    <input required type="text" value={bookingData.firstName || ''} onChange={e => setBookingData({...bookingData, firstName: e.target.value})} className="bg-black/50 border-b-2 border-zinc-800 px-3 py-3 focus:outline-none focus:border-white transition-colors text-white placeholder-zinc-700" placeholder="Elon" />
                                </div>
                                <div className="flex flex-col group">
                                    <label className="text-xs text-zinc-400 mb-2 uppercase tracking-wider font-semibold group-focus-within:text-white transition-colors">Last Name</label>
                                    <input required type="text" value={bookingData.lastName || ''} onChange={e => setBookingData({...bookingData, lastName: e.target.value})} className="bg-black/50 border-b-2 border-zinc-800 px-3 py-3 focus:outline-none focus:border-white transition-colors text-white placeholder-zinc-700" placeholder="Musk" />
                                </div>
                            </div>
                            <div className="flex flex-col group">
                                <label className="text-xs text-zinc-400 mb-2 uppercase tracking-wider font-semibold group-focus-within:text-white transition-colors">Email Address</label>
                                <input required type="email" value={bookingData.email || ''} onChange={e => setBookingData({...bookingData, email: e.target.value})} className="bg-black/50 border-b-2 border-zinc-800 px-3 py-3 focus:outline-none focus:border-white transition-colors text-white placeholder-zinc-700" placeholder="elon@example.com" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="flex flex-col group md:col-span-2">
                                    <label className="text-xs text-zinc-400 mb-2 uppercase tracking-wider font-semibold group-focus-within:text-white transition-colors">City</label>
                                    <input required type="text" value={bookingData.city || ''} onChange={e => setBookingData({...bookingData, city: e.target.value})} className="bg-black/50 border-b-2 border-zinc-800 px-3 py-3 focus:outline-none focus:border-white transition-colors text-white placeholder-zinc-700" placeholder="Bangalore" />
                                </div>
                                <div className="flex flex-col group">
                                    <label className="text-xs text-zinc-400 mb-2 uppercase tracking-wider font-semibold group-focus-within:text-white transition-colors">Date</label>
                                    <input required type="text" value={bookingData.date || ''} onChange={e => setBookingData({...bookingData, date: e.target.value})} className="bg-black/50 border-b-2 border-zinc-800 px-3 py-3 focus:outline-none focus:border-white transition-colors text-white placeholder-zinc-700" placeholder="Saturday" />
                                </div>
                            </div>
                            
                            <p className="text-xs text-zinc-600 leading-relaxed mt-4">By clicking "Submit", you authorize Zenith to contact you via the information provided above.</p>
                            
                            <button disabled={status === 'submitting'} type="submit" className="w-full bg-white text-black font-semibold tracking-wide rounded-sm py-4 hover:bg-zinc-200 transition-all mt-8">
                                {status === 'submitting' ? 'Processing...' : 'Submit Request'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
}

const Footer = () => {
    const { sectionRefs } = useContext(AppContext);
    return (
        <footer ref={sectionRefs.contact} id="contact" className="bg-black pt-20 pb-12 border-t border-zinc-900 flex flex-col items-center justify-center text-zinc-500 text-sm">
            <h2 className="text-2xl font-bold tracking-[0.3em] text-white/50 mb-12">ZENITH</h2>
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 mb-10 text-xs font-medium tracking-wider uppercase">
                <a href="#" className="hover:text-white transition-colors">ZENITH © 2026</a>
                <a href="#" className="hover:text-white transition-colors">Privacy & Legal</a>
                <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
        </footer>
    );
};

// ---------------------------------------------------------
// Smart AI Backend Chat Integration Component
// ---------------------------------------------------------
const ChatAssistant = () => {
    const { executeAIAction, cars, currency, formatPrice } = useContext(AppContext);
    
    // DEPLOYMENT TIP: Change this to your Render URL (e.g., https://zenith-api.onrender.com) after deploying!
    const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:8000' 
        : ''; // Vercel will use the relative path if hosted together, or you can paste your Render URL here.
    
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: "Welcome to Zenith! Try asking me to 'Compare top 2 cars' or 'Show SUVs under 20 Lakhs'.", sender: 'bot' }
    ]);
    const [inputValue, setInputValue] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    // Smart Local Knowledge Engine (Robust fallback if backend is offline)
    const localAIResponse = (query) => {
        const q = query.toLowerCase();
        let action = "none";
        let data = {};
        let response = "";

        // 1. Helper: Find car by name or ID
        const carMatch = cars.find(c => q.includes(c.name.toLowerCase()) || q.includes(c.id.toLowerCase()));
        
        // 2. Intent: Price/Budget Query
        const priceMatch = q.match(/under\s*(\d+)|below\s*(\d+)|budget\s*of\s*(\d+)/);
        if (priceMatch) {
            const rawPrice = parseInt(priceMatch[1] || priceMatch[2] || priceMatch[3]);
            const multiplier = q.includes('lakh') ? 100000 : 1;
            const maxPrice = rawPrice * multiplier;
            
            const affordableCars = cars.filter(c => c.price <= maxPrice);
            if (affordableCars.length > 0) {
                action = "filter_cars";
                data = { maxPrice };
                response = `I've found ${affordableCars.length} models within your budget of ${formatPrice(maxPrice / currency.rate)}. You can see them highlighted in the inventory.`;
            } else {
                const cheapest = [...cars].sort((a,b)=>a.price-b.price)[0];
                response = `Our most accessible model is the ${cheapest.name}, starting at ${formatPrice(cheapest.price)}. Would you like to see our most budget-friendly options?`;
            }
        }
        // 3. Intent: Specific Car Inquiry
        else if (carMatch) {
            action = "highlight_car";
            data = { car_id: carMatch.id };
            
            if (q.includes('range') || q.includes('mileage')) {
                response = `The ${carMatch.name} offers an impressive range of ${carMatch.range} miles on a single charge.`;
            } else if (q.includes('price') || q.includes('cost')) {
                response = `The ${carMatch.name} starts at ${formatPrice(carMatch.price)}. It's one of our most popular ${carMatch.type}s.`;
            } else if (q.includes('speed') || q.includes('fast')) {
                response = `The ${carMatch.name} can reach a top speed of ${carMatch.topSpeed} km/h and accelerates 0-60 in just ${carMatch.acceleration} seconds.`;
            } else {
                response = `The ${carMatch.name} is a premium ${carMatch.type} featuring ${carMatch.features.slice(0, 3).join(', ')}. I've highlighted it for you.`;
            }
        }
        // 4. Intent: Category Search (SUV/Sedan)
        else if (q.includes('suv') || q.includes('utility') || q.includes('big car')) {
            action = "filter_cars";
            data = { type: "SUV" };
            const suvs = cars.filter(c => c.type.includes('SUV')).map(c => c.name).join(', ');
            response = `Zenith offers several world-class SUVs including the ${suvs}. I've filtered the view to show our full SUV range.`;
        }
        else if (q.includes('sedan') || q.includes('luxury car')) {
            action = "filter_cars";
            data = { type: "Sedan" };
            response = "I've brought up our executive sedan collection. These models prioritize aerodynamics and cabin silence.";
        }
        // 5. Intent: Comparison
        else if (q.includes('compare') || q.includes('vs') || q.includes('difference')) {
            action = "compare_cars";
            data = { cars: ["Zenith Voyager", "Zenith Safari"] };
            response = "I've opened the comparison dashboard for our flagship models. You can see how they stack up in range and performance.";
        }
        // 6. Intent: Booking / Test Drive
        else if (q.includes('book') || q.includes('test drive') || q.includes('schedule') || q.includes('drive')) {
            action = "fill_booking_form";
            data = { city: "your city", date: "preferred date" };
            response = "Excellent choice. I'm moving you to our booking section to finalize your test drive details.";
        }
        // 7. Intent: Navigation / Features
        else if (q.includes('feature') || q.includes('safety') || q.includes('tech')) {
            action = "scroll_section";
            data = { section_id: "features" };
            response = "Zenith vehicles are pioneers in safety and AI technology. Let me show you what makes our platform unique.";
        }
        // 8. Intent: Greeting / Small Talk
        else if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
            const greetings = [
                "Hello! I'm Zenith-AI. How may I assist you with our luxury EV collection today?",
                "Welcome to the future of mobility. How can I help you explore Zenith Motors?",
                "Greetings! Looking for a specific model or just browsing our latest innovations?"
            ];
            response = greetings[Math.floor(Math.random() * greetings.length)];
        }
        else if (q.includes('thank')) {
            response = "It's my pleasure. Is there anything else you'd like to know about Zenith?";
        }
        // Default
        else {
            response = "I'm not sure I understood that perfectly. I can help you find SUVs, compare specs, or book a test drive. What would you like to explore?";
        }

        return { action, data, response };
    };


    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isOpen, isTyping]);

    const handleSend = async (e) => {
        e.preventDefault();
        const userInput = inputValue;
        if (!userInput.trim()) return;

        const userMsg = { id: Date.now(), text: userInput, sender: 'user' };
        setMessages(prev => [...prev, userMsg]);
        setInputValue("");
        setIsTyping(true);

        // DELAY for "Thinking" effect
        setTimeout(async () => {
            try {
                const res = await fetch(`${API_URL}/ask`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query: userInput })
                });
                
                if (!res.ok) throw new Error("Backend unreachable");
                
                const payload = await res.json();
                setIsTyping(false);
                setMessages(prev => [...prev, { id: Date.now() + 1, text: payload.response, sender: 'bot' }]);
                executeAIAction(payload.action, payload.data);

            } catch (error) {
                // FAIL OVER TO LOCAL ORCHESTRATOR
                const fallback = localAIResponse(userInput);
                setIsTyping(false);
                setMessages(prev => [...prev, { id: Date.now() + 1, text: fallback.response, sender: 'bot' }]);
                executeAIAction(fallback.action, fallback.data);
            }
        }, 1000);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end animate-fade-in-up">
            {isOpen && (
                <div className="w-80 sm:w-96 bg-[#111111] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden mb-4 flex flex-col h-[500px] max-h-[80vh]">
                    <div className="bg-[#1a1a1a] px-5 py-4 border-b border-zinc-800 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                            <h3 className="font-medium text-white tracking-wide text-sm">Zenith Assistant</h3>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="text-zinc-400 hover:text-white transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>

                    <div className="flex-1 p-5 overflow-y-auto bg-[#111111] flex flex-col gap-4">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${msg.sender === 'user' ? 'bg-white text-black rounded-br-sm' : 'bg-[#1a1a1a] text-zinc-300 rounded-bl-sm border border-zinc-800 shadow-lg'}`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="bg-[#1a1a1a] border border-zinc-800 rounded-2xl rounded-bl-sm px-4 py-3.5 flex gap-1 items-center shadow-lg">
                                    <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-4 bg-[#111111] border-t border-zinc-800">
                        <form onSubmit={handleSend} className="relative flex items-center">
                            <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder="Message Zenith AI..." className="w-full bg-[#1a1a1a] text-white text-sm rounded-full pl-5 pr-12 py-3 focus:outline-none focus:ring-1 focus:ring-white border border-transparent transition-all placeholder-zinc-600" />
                            <button type="submit" disabled={!inputValue.trim()} className="absolute right-2 w-8 h-8 flex items-center justify-center rounded-full bg-white text-black disabled:opacity-50 disabled:bg-[#333] transition-all hover:bg-zinc-200">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-0.5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {!isOpen && (
                <button onClick={() => setIsOpen(true)} className="w-14 h-14 bg-white text-black rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.15)] hover:scale-105 transition-transform">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                </button>
            )}
        </div>
    );
};

// ---------------------------------------------------------
// Main Extracted App Layout bounded by AppContext
// ---------------------------------------------------------
const AppContent = () => {
    const { loading } = useContext(AppContext);

    if (loading) {
        return (
            <div className="h-screen bg-black flex flex-col items-center justify-center text-white text-2xl tracking-[0.5em] font-light">
                <div className="animate-pulse mb-8">ZENITH</div>
                <div className="w-48 h-[1px] bg-zinc-800 overflow-hidden relative">
                    <div className="absolute top-0 left-0 h-full bg-white animate-[progress_1s_ease-in-out_infinite]"></div>
                </div>
                <style>{`@keyframes progress { 0% { width: 0%; left: 0; } 50% { width: 40%; left: 30%; } 100% { width: 0%; left: 100%; } }`}</style>
            </div>
        );
    }

    return (
        <div className="bg-black text-white min-h-screen font-sans scroll-smooth">
            <Navbar />
            <Hero />
            <CarListing />
            <Features />
            <Comparison />
            <OrderSection />
            <Footer />
            <ChatAssistant />
        </div>
    );
};

// Injection
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <AppProvider>
        <AppContent />
    </AppProvider>
);
