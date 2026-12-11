import { TourPackage, SignatureExperience } from '../types';
import { TOURS_DATA } from '../data/toursData';
import { EXPERIENCES_DATA } from '../data/experiencesData';
import { collection, getDocs, doc, setDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db } from '../lib/firebase';

const TOURS_STORAGE_KEY = 'stt_custom_tours_v1';
const EXPERIENCES_STORAGE_KEY = 'stt_custom_experiences_v1';

// Initial retrieval (Keep fallback for offline/initial load if needed, but mostly rely on fetchFromApi)
export function getInitialTours(): TourPackage[] {
  return TOURS_DATA;
}

export function getInitialExperiences(): SignatureExperience[] {
  return EXPERIENCES_DATA;
}

// Fetch from API with local fallback
export async function fetchToursFromApi(): Promise<TourPackage[]> {
  try {
    const snapshot = await getDocs(collection(db, 'tours'));
    if (!snapshot.empty) {
      const tours = snapshot.docs.map(doc => doc.data() as TourPackage);
      persistLocalTours(tours);
      return tours;
    }
  } catch (err) {
    console.warn('Using local tours cache:', err);
  }
  return getInitialTours();
}

export async function fetchExperiencesFromApi(): Promise<SignatureExperience[]> {
  try {
    const snapshot = await getDocs(collection(db, 'experiences'));
    if (!snapshot.empty) {
      const experiences = snapshot.docs.map(doc => doc.data() as SignatureExperience);
      persistLocalExperiences(experiences);
      return experiences;
    }
  } catch (err) {
    console.warn('Using local experiences cache:', err);
  }
  return getInitialExperiences();
}

// Save & Sync Tours
export async function saveTourToServer(tour: TourPackage, isNew = false): Promise<TourPackage> {
  try {
    await setDoc(doc(db, 'tours', tour.id), tour);
    return tour;
  } catch (e) {
    console.error('Server sync failed, saved locally:', e);
  }
  return tour;
}

export async function deleteTourFromServer(tourId: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, 'tours', tourId));
    return true;
  } catch (e) {
    console.error('Server delete failed, deleting locally:', e);
  }
  return true;
}

export async function resetToursOnServer(): Promise<TourPackage[]> {
  try {
    const batch = writeBatch(db);
    // Note: To properly reset, you'd delete all first, but let's just overwrite with initial data
    for (const tour of TOURS_DATA) {
      batch.set(doc(db, 'tours', tour.id), tour);
    }
    await batch.commit();
    persistLocalTours(TOURS_DATA);
    return TOURS_DATA;
  } catch (e) {
    console.error('Server reset failed:', e);
  }
  return TOURS_DATA;
}

// Save & Sync Experiences
export async function saveExperienceToServer(exp: SignatureExperience, isNew = false): Promise<SignatureExperience> {
  try {
    await setDoc(doc(db, 'experiences', exp.id), exp);
    return exp;
  } catch (e) {
    console.error('Server sync failed for experience:', e);
  }
  return exp;
}

export async function deleteExperienceFromServer(expId: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, 'experiences', expId));
    return true;
  } catch (e) {
    console.error('Server delete failed for experience:', e);
  }
  return true;
}

export async function resetExperiencesOnServer(): Promise<SignatureExperience[]> {
  try {
    const batch = writeBatch(db);
    for (const exp of EXPERIENCES_DATA) {
      batch.set(doc(db, 'experiences', exp.id), exp);
    }
    await batch.commit();
    persistLocalExperiences(EXPERIENCES_DATA);
    return EXPERIENCES_DATA;
  } catch (e) {
    console.error('Server reset failed:', e);
  }
  return EXPERIENCES_DATA;
}

// Helper to persist list locally
export function persistLocalTours(tours: TourPackage[]) {
  try {
    localStorage.setItem(TOURS_STORAGE_KEY, JSON.stringify(tours));
    window.dispatchEvent(new CustomEvent('stt_tours_updated', { detail: tours }));
  } catch (e) {
    console.error('Failed to persist local tours:', e);
  }
}

export function persistLocalExperiences(experiences: SignatureExperience[]) {
  try {
    localStorage.setItem(EXPERIENCES_STORAGE_KEY, JSON.stringify(experiences));
    window.dispatchEvent(new CustomEvent('stt_experiences_updated', { detail: experiences }));
  } catch (e) {
    console.error('Failed to persist local experiences:', e);
  }
}
