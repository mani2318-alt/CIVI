import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, deleteDoc, doc } from "firebase/firestore";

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

const clearUsers = async () => {
    try {
        console.log("Fetching users from Firestore...");
        const usersSnap = await getDocs(collection(db, "users"));
        const userDocs = usersSnap.docs;

        console.log(`Found ${userDocs.length} users in database.`);

        for (const userDoc of userDocs) {
            const uid = userDoc.id;

            // Delete votes subcollection
            const votesSnap = await getDocs(collection(db, "users", uid, "votes"));
            for (const voteDoc of votesSnap.docs) {
                await deleteDoc(doc(db, "users", uid, "votes", voteDoc.id));
                console.log(`Deleted vote ${voteDoc.id} for user ${uid}`);
            }

            // Delete user doc
            await deleteDoc(doc(db, "users", uid));
            console.log(`Deleted user profile ${uid}`);
        }

        console.log("All user data in Firestore has been wiped successfully!");
    } catch (e) {
        console.error("Error wiping users: ", e);
    }
};

clearUsers().then(() => process.exit(0));
