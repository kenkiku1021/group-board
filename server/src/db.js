import Firestore from '@google-cloud/firestore';

const BOARDS_COLLECTION = 'boards';
const OBJECTS_SUBCOLLECTION = 'objects';

let _db;

function getDb() {
    if (!_db && process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        _db = new Firestore();
    }
    return _db;
}

export async function testDb() {
    const db = getDb();
    const docRef = db.collection('test').doc('sampleDoc');
    await docRef.set({ message: 'Hello, Firestore!' });
    const doc = await docRef.get();
    console.log('Document data:', doc.data());
}

export async function appendObjectToBoard(room, id, obj) {
    const db = getDb();
    if (!db) {
        console.warn('Firestore is not initialized. Skipping database operation.');
        return;
    }
    const now = new Date();
    const objData = JSON.parse(obj);
    const data = {
        id: id,
        type: objData.type,
        content: obj,
        createdAt: now,
        updatedAt: now,
    };
    const objectsRef = db.collection(BOARDS_COLLECTION).doc(room).collection(OBJECTS_SUBCOLLECTION);
    return await objectsRef.doc(id).set(data);
}

export async function getObjectsForBoard(room) {
    const db = getDb();
    if (!db) {
        console.warn('Firestore is not initialized. Skipping database operation.');
        return [];
    }
    const objectsRef = db.collection(BOARDS_COLLECTION).doc(room).collection(OBJECTS_SUBCOLLECTION).orderBy('createdAt', 'asc') ;
    const snapshot = await objectsRef.get();
    const objects = [];
    snapshot.forEach(doc => {
        objects.push(doc.data());
    });
    return objects;
}

export async function updateObjectInBoard(room, id, obj) {
    const db = getDb();
    if (!db) {
        console.warn('Firestore is not initialized. Skipping database operation.');
        return;
    }
    const now = new Date();
    const objData = JSON.parse(obj);
    const data = {
        id: id,
        type: objData.type,
        content: obj,
        updatedAt: now,
    };
    const objectsRef = db.collection(BOARDS_COLLECTION).doc(room).collection(OBJECTS_SUBCOLLECTION);
    return await objectsRef.doc(id).update(data);
}

export async function deleteObjectFromBoard(room, id) {
    const db = getDb();
    if (!db) {
        console.warn('Firestore is not initialized. Skipping database operation.');
        return;
    }
    const objectsRef = db.collection(BOARDS_COLLECTION).doc(room).collection(OBJECTS_SUBCOLLECTION);
    return await objectsRef.doc(id).delete();
}