import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  arrayUnion,
  increment,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { LEAVE_TYPE_ALLOCATION, TOTAL_LEAVE_ALLOCATION } from './leaveConfig';

const buildDefaultLeaves = () => ({
  sick: { taken: 0, quota: LEAVE_TYPE_ALLOCATION.sick },
  casual: { taken: 0, quota: LEAVE_TYPE_ALLOCATION.casual },
  public: { taken: 0, quota: LEAVE_TYPE_ALLOCATION.public },
});

const getRandomId = () => {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
  } catch (error) {
    // ignore
  }
  return `log-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

/**
 * Add a new employee to Firestore
 * @param {Object} employeeData - Employee data to add
 * @returns {Promise<string>} - Employee ID
 */
export const addEmployeeToFirestore = async (employeeData) => {
  try {
    const docRef = await addDoc(collection(db, 'employees'), {
      employeeId: employeeData.employeeId,
      name: employeeData.name,
      nationality: employeeData.nationality,
      designation: employeeData.designation,
      totalLeaves: TOTAL_LEAVE_ALLOCATION,
      leaves: buildDefaultLeaves(),
      leaveLogs: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error adding employee:', error);
    throw new Error(error.message);
  }
};

/**
 * Fetch all employees from Firestore
 * @returns {Promise<Array>} - Array of employees with their IDs
 */
export const fetchEmployeesFromFirestore = async () => {
  try {
    const q = query(collection(db, 'employees'), orderBy('name', 'asc'));
    const querySnapshot = await getDocs(q);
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
    throw new Error(error.message);
  }
};

/**
 * Set up real-time listener for employees
 * @param {Function} callback - Function to call when data changes
 * @returns {Function} - Unsubscribe function
 */
export const subscribeToEmployees = (callback, onError) => {
  try {
    const q = query(collection(db, 'employees'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const employees = [];
        querySnapshot.forEach((docSnapshot) => {
          employees.push({
            id: docSnapshot.id,
            ...docSnapshot.data(),
          });
        });
        callback(employees);
      },
      (error) => {
        console.error('Error listening to employees:', error);
        onError?.(error);
      }
    );

    return unsubscribe;
  } catch (error) {
    console.error('Error setting up listener:', error);
    onError?.(error);
    throw new Error(error.message);
  }
};

/**
 * Subscribe to a single employee document
 * @param {string} employeeId
 * @param {Function} callback
 * @returns {Function} unsubscribe handler
 */
export const subscribeToEmployeeById = (employeeId, callback) => {
  if (!employeeId) return () => {};
  const employeeRef = doc(db, 'employees', employeeId);
  return onSnapshot(employeeRef, (snapshot) => {
    if (snapshot.exists()) {
      callback({
        id: snapshot.id,
        ...snapshot.data(),
      });
    } else {
      callback(null);
    }
  });
};

/**
 * Update employee leave record
 * @param {string} employeeId - Employee ID
 * @param {Object} leaveData - Leave update data
 * @returns {Promise<void>}
 */
export const updateEmployeeLeaveToFirestore = async (employeeId, leaveData) => {
  try {
    await updateDoc(doc(db, 'employees', employeeId), {
      leaves: leaveData,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating leave:', error);
    throw new Error(error.message);
  }
};

/**
 * Delete an employee from Firestore
 * @param {string} employeeId - Employee ID to delete
 * @returns {Promise<void>}
 */
export const deleteEmployeeFromFirestore = async (employeeId) => {
  try {
    await deleteDoc(doc(db, 'employees', employeeId));
  } catch (error) {
    console.error('Error deleting employee:', error);
    throw new Error(error.message);
  }
};

/**
 * Log leave activity for an employee
 * @param {string} employeeId - Employee ID
 * @param {Object} leaveLog - Leave log entry
 * @returns {Promise<void>}
 */
export const logLeaveToFirestore = async (employeeId, leaveLog) => {
  try {
    const employeeRef = doc(db, 'employees', employeeId);
    const employeeSnap = await getDocs(query(collection(db, 'employees'), orderBy('name')));
    
    // Get current employee data
    let currentData = null;
    employeeSnap.forEach((doc) => {
      if (doc.id === employeeId) {
        currentData = doc.data();
      }
    });

    if (currentData) {
      const updatedLogs = [...(currentData.leaveLogs || []), leaveLog];
      await updateDoc(employeeRef, {
        leaveLogs: updatedLogs,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('Error logging leave:', error);
    throw new Error(error.message);
  }
};

/**
 * Allocate leave to an employee and append a leave log
 * @param {string} employeeId
 * @param {'sick'|'casual'|'public'} leaveType
 * @returns {Promise<void>}
 */
export const allocateLeaveToEmployee = async (employeeId, leaveType) => {
  if (!employeeId || !leaveType) {
    throw new Error('Missing employeeId or leaveType');
  }

  const employeeRef = doc(db, 'employees', employeeId);
  const now = new Date();
  const logEntry = {
    id: getRandomId(),
    type: leaveType,
    date: now.toISOString().split('T')[0],
    timestamp: now.toISOString(),
    duration: 1,
  };

  try {
    await updateDoc(employeeRef, {
      [`leaves.${leaveType}.taken`]: increment(1),
      leaveLogs: arrayUnion(logEntry),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error allocating leave:', error);
    throw new Error(error.message);
  }
};

