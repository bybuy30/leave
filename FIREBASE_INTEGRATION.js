/**
 * FIREBASE INTEGRATION GUIDE
 * 
 * This file provides a complete example of how to integrate Firebase/Firestore
 * into the Leave Tracker application.
 */

// Step 1: Install Firebase SDK
// npm install firebase

// Step 2: Create src/config/firebase.js
// Example file content below:

/*
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Your Firebase configuration from Firebase Console
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);

// Initialize Auth
export const auth = getAuth(app);

export default app;
*/

// Step 3: Update src/utils/firebaseHelpers.js with actual implementations

/*
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  query,
  where,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Add a new employee
export const addEmployeeToFirestore = async (employeeData) => {
  try {
    const docRef = await addDoc(collection(db, 'employees'), {
      ...employeeData,
      totalLeaves: 30,
      leavesUsed: 0,
      leavesRemaining: 30,
      leaveBreakdown: {
        casual: { used: 0, total: 10, remaining: 10 },
        sick: { used: 0, total: 10, remaining: 10 },
        public: { used: 0, total: 10, remaining: 10 },
      },
      leaveLogs: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding employee:', error);
    throw error;
  }
};

// Update employee leave
export const updateEmployeeLeaveToFirestore = async (employeeId, leaveData) => {
  try {
    await updateDoc(doc(db, 'employees', employeeId), {
      leaveBreakdown: leaveData,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating leave:', error);
    throw error;
  }
};

// Delete employee
export const deleteEmployeeFromFirestore = async (employeeId) => {
  try {
    await deleteDoc(doc(db, 'employees', employeeId));
  } catch (error) {
    console.error('Error deleting employee:', error);
    throw error;
  }
};

// Fetch all employees
export const fetchEmployeesFromFirestore = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'employees'));
    const employees = [];
    querySnapshot.forEach((doc) => {
      employees.push({
        id: doc.id,
        ...doc.data(),
      });
    });
    return employees;
  } catch (error) {
    console.error('Error fetching employees:', error);
    throw error;
  }
};

// Log leave activity
export const logLeaveToFirestore = async (employeeId, leaveLog) => {
  try {
    await addDoc(collection(db, 'leaveLogs'), {
      employeeId,
      ...leaveLog,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error logging leave:', error);
    throw error;
  }
};
*/

// Step 4: Update App.jsx to use Firestore

/*
import { useEffect } from 'react';
import { fetchEmployeesFromFirestore, addEmployeeToFirestore } from './utils/firebaseHelpers';

function App() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch employees on mount
  useEffect(() => {
    const loadEmployees = async () => {
      try {
        const data = await fetchEmployeesFromFirestore();
        setEmployees(data);
      } catch (error) {
        console.error('Failed to load employees:', error);
      } finally {
        setLoading(false);
      }
    };

    loadEmployees();
  }, []);

  const handleAddEmployee = async (formData) => {
    try {
      const newId = await addEmployeeToFirestore(formData);
      // Refresh employees list
      const updatedEmployees = await fetchEmployeesFromFirestore();
      setEmployees(updatedEmployees);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to add employee:', error);
      alert('Failed to add employee. Please try again.');
    }
  };

  // ... rest of component
}
*/

// Firestore Database Schema

/*
Collections:

1. employees (Main collection)
   ├── id (Document ID - auto-generated)
   ├── name (string)
   ├── designation (string)
   ├── country (string)
   ├── email (string)
   ├── avatar (string - URL)
   ├── totalLeaves (number)
   ├── leavesUsed (number)
   ├── leavesRemaining (number)
   ├── leaveBreakdown (object)
   │   ├── casual (object)
   │   │   ├── used (number)
   │   │   ├── total (number)
   │   │   └── remaining (number)
   │   ├── sick (object)
   │   │   ├── used (number)
   │   │   ├── total (number)
   │   │   └── remaining (number)
   │   └── public (object)
   │       ├── used (number)
   │       ├── total (number)
   │       └── remaining (number)
   ├── leaveLogs (array of objects)
   │   ├── date (string - YYYY-MM-DD)
   │   ├── type (string - casual|sick|public)
   │   └── duration (number - days)
   ├── createdAt (timestamp)
   └── updatedAt (timestamp)

2. leaveLogs (Audit trail)
   ├── employeeId (string - reference to employees)
   ├── date (string - YYYY-MM-DD)
   ├── type (string - casual|sick|public)
   ├── duration (number)
   ├── status (string - approved|pending|rejected)
   ├── reason (string)
   ├── timestamp (timestamp)
   └── appliedAt (timestamp)

3. leavePolicy (Configuration)
   ├── id (string - "default")
   ├── casual (object)
   │   ├── total (number - 10)
   │   └── description (string)
   ├── sick (object)
   │   ├── total (number - 10)
   │   └── description (string)
   └── public (object)
       ├── total (number - 10)
       └── description (string)
*/

// Firestore Rules (Security Rules)

/*
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read all employees
    match /employees/{employee} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.token.admin == true;
      allow update: if request.auth != null && (request.auth.token.admin == true || request.auth.uid == resource.data.userId);
      allow delete: if request.auth != null && request.auth.token.admin == true;
    }

    // Allow users to read leave logs
    match /leaveLogs/{log} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.token.admin == true;
      allow update: if request.auth != null && request.auth.token.admin == true;
      allow delete: if request.auth != null && request.auth.token.admin == true;
    }

    // Allow anyone to read leave policy
    match /leavePolicy/{doc=**} {
      allow read: if request.auth != null;
    }
  }
}
*/

// Tips for Firebase Integration

/*
1. Environment Variables:
   - Create a .env.local file
   - Add your Firebase config as environment variables
   - Use import.meta.env to access them

2. Error Handling:
   - Always wrap Firebase calls in try-catch blocks
   - Provide user-friendly error messages
   - Log detailed errors to console for debugging

3. Loading States:
   - Show loading indicators while fetching data
   - Disable buttons during submission
   - Show error messages to users

4. Real-time Updates (Optional):
   - Use onSnapshot() for real-time listeners
   - Remember to unsubscribe on component unmount
   - Update UI when data changes

5. Authentication:
   - Consider adding user authentication
   - Store user ID with employee records
   - Implement role-based access control

6. Performance:
   - Index your Firestore queries for speed
   - Paginate large result sets
   - Cache frequently accessed data
*/

console.log('Firebase Integration Guide loaded. See comments for implementation details.');
