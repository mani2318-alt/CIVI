import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyAuA0F7SKf08Lvl7yyGkCZdUqkTM55n8Ng",
    authDomain: "civicapp-ec0bc.firebaseapp.com",
    projectId: "civicapp-ec0bc",
    storageBucket: "civicapp-ec0bc.firebasestorage.app",
    messagingSenderId: "468710001416",
    appId: "1:468710001416:web:558be5e6dccd21249fbabd"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Helper function to generate dynamic dates
const getFormattedDate = (daysAgo) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: '2-digit' });
};

// Generates an array of extensive bills
const generateExtensiveBills = () => {
    const bills = [
        // Active Bills (<= 7 days ago, so daysAgo between 0 and 6)
        { title: "National AI Governance Bill, 2026", summary: "Establishes a regulatory framework for the ethical development, deployment, and auditing of Artificial Intelligence systems in India.", category: "Technology & Law", introducedBy: "Ministry of Electronics and IT", daysAgo: 1 },
        { title: "Universal Basic Healthcare (Amendment) Bill", summary: "Expands the Ayushman Bharat scheme to cover outpatient care and diagnostic services universally across all demographics.", category: "Healthcare", introducedBy: "Ministry of Health", daysAgo: 2 },
        { title: "Smart City Infrastructure Expansion Act", summary: "Allocates crucial funding for integrating IoT-based traffic systems and public Wi-Fi grids in Tier 2 and Tier 3 cities.", category: "Urban Development", introducedBy: "Ministry of Housing", daysAgo: 3 },
        { title: "Right to Disconnect Bill", summary: "Guarantees employees the legal right not to engage in work-related communications outside of their working hours.", category: "Labor & Employment", introducedBy: "Ministry of Labour", daysAgo: 4 },
        { title: "Farmers' Market Freedom Act", summary: "Dereglates inter-state agricultural commerce, allowing farmers to bypass traditional mandis to sell directly to agribusinesses.", category: "Agriculture", introducedBy: "Ministry of Agriculture", daysAgo: 5 },
        { title: "Digital Rupee Mainstreaming Bill", summary: "Mandates large-scale commercial entities to accept the CBDC (Digital Rupee) to promote cashless infrastructure.", category: "Finance", introducedBy: "Ministry of Finance", daysAgo: 6 },
        { title: "Women's Workforce Participation Act", summary: "Unifies and expands maternity leave benefits and mandates childcare facilities in companies with more than 30 employees.", category: "Social Welfare", introducedBy: "Ministry of Women & Child Development", daysAgo: 2 },
        { title: "Clean Energy Transition Subsidy Bill", summary: "Provides aggressive tax rebates to households transitioning to 100% solar power setups.", category: "Environment", introducedBy: "Ministry of New and Renewable Energy", daysAgo: 4 },
        { title: "Space Commercialization Act", summary: "Defines liability and insurance regulations for private space-tech startups launching domestic satellites.", category: "Space & Defense", introducedBy: "Department of Space", daysAgo: 1 },
        { title: "Digital Privacy and Deepfake Prevention Bill", summary: "Criminalizes the creation and distribution of malicious deepfakes and establishes a fast-track take-down portal.", category: "Information Technology", introducedBy: "Ministry of Electronics and IT", daysAgo: 3 },
        { title: "Urban Green Cover Act", summary: "Requires a minimum of 25% green cover in all new urban housing and commercial estate developments.", category: "Environment", introducedBy: "Ministry of Environment", daysAgo: 5 },
        { title: "Gig Economy Workers Welfare Bill", summary: "Recognizes food-delivery and ride-hailing gig workers as partial employees entitled to health and accidental insurance.", category: "Labor & Employment", introducedBy: "Ministry of Labour", daysAgo: 2 },

        // Older Bills (> 7 days ago, so daysAgo between 8 and 30) - These will show in the "Previous" tab or just the Tracker
        { title: "National Education Standardization Bill", summary: "Aims to standardize primary education curriculum across state boards to ensure equitable learning outcomes.", category: "Education", introducedBy: "Ministry of Education", daysAgo: 10 },
        { title: "Cryptocurrency Taxation (Amendment) Act", summary: "Raises the baseline TDS on virtual digital asset transactions and tightens KYC norms for decentralized exchanges.", category: "Finance", introducedBy: "Ministry of Finance", daysAgo: 14 },
        { title: "Electric Vehicle Battery Standardization Act", summary: "Mandates a universal battery swapping protocol for all 2-wheeler and 3-wheeler EVs manufactured in India.", category: "Transportation", introducedBy: "Ministry of Road Transport", daysAgo: 22 },
        { title: "E-Waste Management and Circular Economy Bill", summary: "Requires tech manufacturers to retrieve and recycle 80% of consumer electronics generated over the past decade.", category: "Environment", introducedBy: "Ministry of Environment", daysAgo: 30 },
        { title: "Inter-State Water Dispute Fast-Track Bill", summary: "Establishes a permanent, unified tribunal with binding authority to settle river-water sharing conflicts within 6 months.", category: "Water Resources", introducedBy: "Ministry of Jal Shakti", daysAgo: 18 },
        { title: "Heritage Monument Preservation (Amendment) Act", summary: "Allows public-private partnerships for the maintenance and revenue-generation of Grade-B historical monuments.", category: "Culture", introducedBy: "Ministry of Culture", daysAgo: 12 },
        { title: "Public Transport Accessibility Act", summary: "Mandates 100% wheelchair accessibility and dedicated sensory-friendly zones in all upcoming metro and rail projects.", category: "Social Welfare", introducedBy: "Ministry of Social Justice", daysAgo: 16 },
        { title: "Drone Commercial Aviation Bill", summary: "Sets the airspace corridors and regulatory limitations for commercial package delivery via drones in urban sectors.", category: "Civil Aviation", introducedBy: "Ministry of Civil Aviation", daysAgo: 24 },
        { title: "Cyber Security Battalion Formation Act", summary: "Authorizes the creation of a dedicated armed forces battalion focused exclusively on offensive and defensive state-sponsored cyber warfare.", category: "Defense", introducedBy: "Ministry of Defence", daysAgo: 20 },
        { title: "Rural Broadband Universalization Act", summary: "Allocates 50,000 Crores to ensure high-speed optical fiber connectivity reaches the last 10,000 unconnected villages.", category: "Telecommunications", introducedBy: "Ministry of Communications", daysAgo: 28 },
        { title: "Plastic Manufacturing Ban (Phase II) Bill", summary: "Completely phases out the domestic manufacturing of multi-layered packaging plastics in the FMCG sector.", category: "Environment", introducedBy: "Ministry of Environment", daysAgo: 9 },
        { title: "Startup Seed Fund Allocation Bill", summary: "Expands the national seed fund structure to prioritize early-stage investments in agritech and biotech domains.", category: "Commerce", introducedBy: "Ministry of Commerce", daysAgo: 11 },
        { title: "National Semiconductor Policy Bill", summary: "Offers extreme production-linked incentives to establish heavy chip-manufacturing foundries on Indian soil.", category: "Technology", introducedBy: "Ministry of Electronics and IT", daysAgo: 15 }
    ];

    return bills.map(b => ({
        title: b.title,
        summary: b.summary,
        category: b.category,
        introducedBy: b.introducedBy,
        date: getFormattedDate(b.daysAgo)
    }));
};

const massiveSeed = async () => {
    try {
        console.log("Preparing to flood database with extensive Indian Bills...");
        const newBills = generateExtensiveBills();

        const billsCollection = collection(db, "bills");
        let count = 0;

        for (const bill of newBills) {
            await addDoc(billsCollection, bill);
            count++;
            console.log(`Added: ${bill.title} (${bill.date})`);
        }

        console.log(`\nSuccessfully injected ${count} highly detailed new bills into the secure Firestore database!`);
    } catch (e) {
        console.error("Database Seeding Error:", e);
    }
};

massiveSeed().then(() => process.exit(0));
