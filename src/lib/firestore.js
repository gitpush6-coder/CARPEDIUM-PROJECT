import { db } from "./firebase";
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  startAfter,
  addDoc,
  serverTimestamp,
  increment,
  runTransaction,
  writeBatch
} from "firebase/firestore";

const sanitizeForFirestore = (value) => {
  if (value === undefined) {
    return undefined;
  }

  if (value === null) {
    return null;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => sanitizeForFirestore(item))
      .filter((item) => item !== undefined);
  }

  if (typeof value === "object") {
    const sanitized = {};
    Object.entries(value).forEach(([key, nestedValue]) => {
      const cleanedValue = sanitizeForFirestore(nestedValue);
      if (cleanedValue !== undefined) {
        sanitized[key] = cleanedValue;
      }
    });
    return sanitized;
  }

  return value;
};

const sanitizeDocumentData = (data) => {
  if (data === undefined) {
    return {};
  }

  const sanitized = sanitizeForFirestore(data);
  return sanitized === undefined ? {} : sanitized;
};

export const getDocument = async (collectionName, docId) => {
  try {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    throw new Error(`Failed to get document: ${error.message}`);
  }
};

export const getCollection = async (collectionName, options = {}) => {
  try {
    const { where: whereClause, orderBy: orderByClause, limit: limitClause } = options;
    let q = collection(db, collectionName);

    if (whereClause) {
      q = query(q, where(whereClause.field, whereClause.operator, whereClause.value));
    }

    if (orderByClause) {
      q = query(q, orderBy(orderByClause.field, orderByClause.direction || "asc"));
    }

    if (limitClause) {
      q = query(q, limit(limitClause));
    }

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw new Error(`Failed to get collection: ${error.message}`);
  }
};

export const createDocument = async (collectionName, data) => {
  try {
    const cleanedData = sanitizeDocumentData(data);
    const docRef = await addDoc(collection(db, collectionName), {
      ...cleanedData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id: docRef.id, ...cleanedData };
  } catch (error) {
    throw new Error(`Failed to create document: ${error.message}`);
  }
};

export const setDocument = async (collectionName, docId, data) => {
  try {
    const cleanedData = sanitizeDocumentData(data);
    const docRef = doc(db, collectionName, docId);
    await setDoc(docRef, {
      ...cleanedData,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    return { id: docId, ...cleanedData };
  } catch (error) {
    throw new Error(`Failed to set document: ${error.message}`);
  }
};

export const updateDocument = async (collectionName, docId, data) => {
  try {
    const cleanedData = sanitizeDocumentData(data);
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      ...cleanedData,
      updatedAt: serverTimestamp(),
    });
    return { id: docId, ...cleanedData };
  } catch (error) {
    throw new Error(`Failed to update document: ${error.message}`);
  }
};

export const deleteDocument = async (collectionName, docId) => {
  try {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
    return { id: docId };
  } catch (error) {
    throw new Error(`Failed to delete document: ${error.message}`);
  }
};

export const queryDocuments = async (collectionName, queries = []) => {
  try {
    let q = collection(db, collectionName);
    
    queries.forEach((queryItem) => {
      if (queryItem.type === "where") {
        q = query(q, where(queryItem.field, queryItem.operator, queryItem.value));
      } else if (queryItem.type === "orderBy") {
        q = query(q, orderBy(queryItem.field, queryItem.direction || "asc"));
      } else if (queryItem.type === "limit") {
        q = query(q, limit(queryItem.value));
      } else if (queryItem.type === "startAfter") {
        q = query(q, startAfter(queryItem.value));
      }
    });

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    throw new Error(`Failed to query documents: ${error.message}`);
  }
};

export const incrementField = async (collectionName, docId, field, amount = 1) => {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      [field]: increment(amount),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    throw new Error(`Failed to increment field: ${error.message}`);
  }
};

export const batchUpdate = async (operations) => {
  try {
    const batch = writeBatch(db);
    
    operations.forEach((op) => {
      const docRef = doc(db, op.collection, op.id);
      if (op.type === "set") {
        const cleanedData = sanitizeDocumentData(op.data);
        batch.set(docRef, { ...cleanedData, updatedAt: serverTimestamp() }, { merge: true });
      } else if (op.type === "update") {
        const cleanedData = sanitizeDocumentData(op.data);
        batch.update(docRef, { ...cleanedData, updatedAt: serverTimestamp() });
      } else if (op.type === "delete") {
        batch.delete(docRef);
      }
    });

    await batch.commit();
    return true;
  } catch (error) {
    throw new Error(`Failed to batch update: ${error.message}`);
  }
};

export const transaction = async (callback) => {
  try {
    return await runTransaction(db, callback);
  } catch (error) {
    throw new Error(`Transaction failed: ${error.message}`);
  }
};

const firestoreService = {
  getDocument,
  getCollection,
  createDocument,
  setDocument,
  updateDocument,
  deleteDocument,
  queryDocuments,
  incrementField,
  batchUpdate,
  transaction,
};

export default firestoreService;
