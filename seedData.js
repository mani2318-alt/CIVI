import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyAuA0F7SKf08Lvl7yyGkCZdUqkTM55n8Ng",
    authDomain: "civicapp-ec0bc.firebaseapp.com",
    projectId: "civicapp-ec0bc",
    storageBucket: "civicapp-ec0bc.firebasestorage.app",
    messagingSenderId: "468710001416",
    appId: "1:468710001416:web:558be5e6dccd21249fbabd",
    measurementId: "G-WLYWXGPV76"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const mapArticles = [
    {
        id: '1',
        title: 'Name and territory of the Union',
        category: 'Part I: Union and its Territory',
        simple: 'India, that is Bharat, shall be a Union of States.',
        content: '(1) India, that is Bharat, shall be a Union of States. (2) The States and the territories thereof shall be as specified in the First Schedule. (3) The territory of India shall comprise— (a) the territories of the States; (b) the Union territories specified in the First Schedule; and (c) such other territories as may be acquired.'
    },
    {
        id: '5',
        title: 'Citizenship at the commencement of the Constitution',
        category: 'Part II: Citizenship',
        simple: 'Defines who is considered a citizen of India at the time the Constitution began.',
        content: 'At the commencement of this Constitution, every person who has his domicile in the territory of India and— (a) who was born in the territory of India; or (b) either of whose parents was born in the territory of India; or (c) who has been ordinarily resident in the territory of India for not less than five years immediately preceding such commencement, shall be a citizen of India.'
    },
    {
        id: '14',
        title: 'Right to Equality',
        category: 'Fundamental Rights',
        simple: 'Everyone is equal before the law, regardless of religion, race, caste, sex, or birthplace.',
        content: 'The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India.'
    },
    {
        id: '15',
        title: 'Prohibition of discrimination',
        category: 'Fundamental Rights',
        simple: 'The State cannot discriminate against any citizen on grounds only of religion, race, caste, sex, place of birth or any of them.',
        content: '(1) The State shall not discriminate against any citizen on grounds only of religion, race, caste, sex, place of birth or any of them. (2) No citizen shall, on grounds only of religion, race, caste, sex, place of birth or any of them, be subject to any disability, liability, restriction or condition with regard to access to shops, public restaurants, hotels and places of public entertainment...'
    },
    {
        id: '16',
        title: 'Equality of opportunity',
        category: 'Fundamental Rights',
        simple: 'Equal opportunity for all citizens in matters relating to employment or appointment to any office under the State.',
        content: '(1) There shall be equality of opportunity for all citizens in matters relating to employment or appointment to any office under the State. (2) No citizen shall, on grounds only of religion, race, caste, sex, descent, place of birth, residence or any of them, be ineligible for, or discriminated against in respect of, any employment or office under the State.'
    },
    {
        id: '19',
        title: 'Protection of certain rights regarding freedom of speech, etc.',
        category: 'Fundamental Rights',
        simple: 'Citizens have the right to speak freely, assemble peacefully, form unions, move freely across India, and practice any profession.',
        content: '(1) All citizens shall have the right— (a) to freedom of speech and expression; (b) to assemble peaceably and without arms; (c) to form associations or unions; (d) to move freely throughout the territory of India; (e) to reside and settle in any part of the territory of India; and (g) to practise any profession, or to carry on any occupation, trade or business.'
    },
    {
        id: '21',
        title: 'Protection of life and personal liberty',
        category: 'Fundamental Rights',
        simple: 'No person shall be deprived of his life or personal liberty except according to procedure established by law.',
        content: 'No person shall be deprived of his life or personal liberty except according to procedure established by law.'
    },
    {
        id: '21A',
        title: 'Right to education',
        category: 'Fundamental Rights',
        simple: 'The State must provide free and compulsory education to all children of the age of six to fourteen years.',
        content: 'The State shall provide free and compulsory education to all children of the age of six to fourteen years in such manner as the State may, by law, determine.'
    },
    {
        id: '25',
        title: 'Freedom of conscience and free profession, practice and propagation of religion',
        category: 'Fundamental Rights',
        simple: 'All persons are equally entitled to freedom of conscience and the right freely to profess, practise and propagate religion.',
        content: '(1) Subject to public order, morality and health and to the other provisions of this Part, all persons are equally entitled to freedom of conscience and the right freely to profess, practise and propagate religion.'
    },
    {
        id: '32',
        title: 'Remedies for enforcement of rights conferred by this Part',
        category: 'Fundamental Rights',
        simple: 'The right to move the Supreme Court to enforce Fundamental Rights. Dr. B.R. Ambedkar called it the "Heart and Soul" of the Constitution.',
        content: '(1) The right to move the Supreme Court by appropriate proceedings for the enforcement of the rights conferred by this Part is guaranteed. (2) The Supreme Court shall have power to issue directions or orders or writs, including writs in the nature of habeas corpus, mandamus, prohibition, quo warranto and certiorari, whichever may be appropriate, for the enforcement of any of the rights conferred by this Part.'
    },
    {
        id: '44',
        title: 'Uniform Civil Code for the citizens',
        category: 'Directive Principles',
        simple: 'The government should try to secure a uniform civil code (common personal laws) for all citizens across India.',
        content: 'The State shall endeavour to secure for the citizens a uniform civil code throughout the territory of India.'
    },
    {
        id: '51A',
        title: 'Fundamental Duties',
        category: 'Duties',
        simple: 'Citizens must respect the Constitution, National Flag, and Anthem. They must cherish freedom struggle ideals, protect sovereignty, and promote harmony.',
        content: 'It shall be the duty of every citizen of India— (a) to abide by the Constitution and respect its ideals and institutions, the National Flag and the National Anthem; (b) to cherish and follow the noble ideals which inspired our national struggle for freedom; (c) to uphold and protect the sovereignty, unity and integrity of India...'
    },
    {
        id: 'A42',
        title: '42nd Amendment Act, 1976',
        category: 'Important Amendments',
        simple: 'Often called the "Mini-Constitution". It added the words "Socialist", "Secular", and "Integrity" to the Preamble, and introduced Fundamental Duties.',
        content: 'An Act further to amend the Constitution of India. Be it enacted by Parliament in the Twenty-seventh Year of the Republic of India. Added new fundamental duties, attempted to reduce the power of the Supreme Court and High Courts.'
    },
    {
        id: 'A73',
        title: '73rd Amendment Act, 1992',
        category: 'Important Amendments',
        simple: 'Provided constitutional status to Panchayati Raj institutions (local self-government in rural areas).',
        content: 'Added Part IX to the Constitution titled "The Panchayats". Provided for a 3-tier system of Panchayats at village, intermediate, and district levels.'
    },
    {
        id: 'A101',
        title: '101st Amendment Act, 2016',
        category: 'Important Amendments',
        simple: 'Introduced the Goods and Services Tax (GST) in India.',
        content: 'An act to amend the Constitution to facilitate the introduction of the Goods and Services Tax (GST) in the country, creating a unified national market.'
    }
];

const mockBills = [
    {
        title: "Digital Data Protection Bill",
        summary: "Establishes a framework for processing digital personal data, ensuring citizens' privacy rights while allowing data use for lawful purposes.",
        category: "Technology",
        introducedBy: "Ministry of IT",
        date: "12 Aug 2025"
    },
    {
        title: "National Education Policy Implementation",
        summary: "Restructures school curriculum to 5+3+3+4 system and promotes regional languages in primary education across all states.",
        category: "Education",
        introducedBy: "Ministry of Education",
        date: "25 Sep 2025"
    },
    {
        title: "Urban Startup Subsidy Scheme",
        summary: "Provides tax benefits and subsidized loans to tech startups registered in tier 2 and tier 3 cities to boost local economies.",
        category: "Economy",
        introducedBy: "Finance Ministry",
        date: "04 Oct 2025"
    },
    {
        title: "Women's Reservation Bill",
        summary: "Reserves 33% of seats in the directly elected Lok Sabha and state legislative assemblies for women.",
        category: "Governance",
        introducedBy: "Ministry of Law and Justice",
        date: "15 Oct 2025"
    },
    {
        title: "Clean Air and Water Act",
        summary: "Introduces stricter emission standards for heavy industries and mandates water recycling in commercial buildings.",
        category: "Environment",
        introducedBy: "Ministry of Environment",
        date: "02 Nov 2025"
    },
    {
        title: "National Health Infrastructure Bill",
        summary: "Aims to establish AIIMS-level hospitals in every state and upgrade district primary healthcare centers.",
        category: "Healthcare",
        introducedBy: "Ministry of Health",
        date: "10 Nov 2025"
    },
    {
        title: "Agricultural Tech Push Scheme",
        summary: "Subsidizes drone technology and IoT sensors for farmers to increase yield and predict weather anomalies.",
        category: "Agriculture",
        introducedBy: "Ministry of Agriculture",
        date: "28 Nov 2025"
    },
    {
        title: "Cybersecurity Framework Act",
        summary: "Mandates critical infrastructure providers to deploy advanced intrusion detection and report breaches within 12 hours.",
        category: "Technology",
        introducedBy: "Home Ministry",
        date: "05 Dec 2025"
    }
];

const seedData = async () => {
    // Seed Constitution Articles
    const constitutionRef = collection(db, "constitution");
    const constitutionSnapshot = await getDocs(constitutionRef);

    if (constitutionSnapshot.empty) {
        console.log("Seeding Constitution Articles...");
        for (const article of mapArticles) {
            // we use the article's own ID as the doc ID to keep it clean
            await setDoc(doc(db, "constitution", article.id), article);
            console.log(`Added Article: ${article.title}`);
        }
    } else {
        console.log("Constitution already seeded. Skipping...");
    }

    // Seed More Bills
    const billsRef = collection(db, "bills");
    const billsSnapshot = await getDocs(billsRef);

    // Always add the extra bills if there's only the original 3
    if (billsSnapshot.size <= 3) {
        console.log("Seeding more detailed Bills...");
        for (const bill of mockBills) {
            // Check if title already exists to avoid dupes
            const exists = billsSnapshot.docs.some(d => d.data().title === bill.title);
            if (!exists) {
                await addDoc(billsRef, bill);
                console.log(`Added bill: ${bill.title}`);
            }
        }
    } else {
        console.log("Bills already populated. Skipping...");
    }

};

seedData().then(() => {
    console.log("Database seeded successfully!");
    process.exit(0);
}).catch(err => {
    console.error("Error seeding database:", err);
    process.exit(1);
});
