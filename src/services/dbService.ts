import { db } from '../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  getDoc, 
  doc, 
  orderBy, 
  limit, 
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';

export const dbService = {
  async getPredictions(type: 'current' | 'success', role: string = 'user', isVip: boolean = false) {
    try {
      const statusToQuery = type === 'current' ? 'published' : 'settled';
      let q: any;

      if (type === 'current') {
          if (role === 'admin') {
            q = query(
              collection(db, 'predictions'), 
              where('type', '==', 'current')
            );
          } else if (isVip) {
            q = query(
              collection(db, 'predictions'), 
              where('type', '==', 'current'),
              where('status', '==', 'published')
            );
          } else {
            // Standard user - only see public or sample published predictions
            q = query(
              collection(db, 'predictions'), 
              where('type', '==', 'current'),
              where('status', '==', 'published'),
              where('visibility', 'in', ['public', 'sample'])
            );
          }
      } else {
          // 'success' tablosu (Kazandıran / Paylaşılan) için
          if (role === 'admin') {
            q = query(collection(db, 'predictions'), where('status', '==', 'settled'));
          } else {
            // Everyone can see settled predictions (they are public by default in our rules)
            q = query(collection(db, 'predictions'), where('status', '==', 'settled'));
          }
      }
      
      const querySnapshot = await getDocs(q);
      let docs: any[] = querySnapshot.docs.map(doc => ({ id: doc.id, ...(doc.data() as Record<string, any>) }));
      
      // Sort client-side to avoid composite index requirements
      docs.sort((a, b) => {
         const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
         const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
         return tB - tA;
      });
      return docs;
    } catch (err) {
      console.error('getPredictions error:', err);
      return [];
    }
  },

  async getPredictionBySlug(slug: string, role: string = 'user', isVip: boolean = false) {
    try {
      let q: any;
      if (role === 'admin') {
         q = query(collection(db, 'predictions'), where('slug', '==', slug), limit(1));
      } else if (isVip) {
         q = query(collection(db, 'predictions'), where('slug', '==', slug), where('status', 'in', ['published', 'settled']), limit(1));
      } else {
         // Standard user can only get if it's public, sample or settled
         q = query(
           collection(db, 'predictions'), 
           where('slug', '==', slug), 
           where('status', 'in', ['published', 'settled']),
           limit(1)
         );
      }
      
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) return null;
      const docData = querySnapshot.docs[0];
      const data = docData.data() as any;

      // Extra safety check for non-vip users on individual doc fetch
      if (role !== 'admin' && !isVip && data.visibility === 'vip' && data.status !== 'settled') {
        return null; // Should be blocked by Firestore rules anyway, but double check
      }

      return { id: docData.id, ...data };
    } catch (err) {
      console.error('getPredictionBySlug error:', err);
      return null;
    }
  },

  async getBlogPosts() {
    try {
      const q = query(collection(db, 'blogs'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.error('getBlogPosts error:', err);
      return [];
    }
  },

  async getBlogPostBySlug(slug: string) {
    try {
      const q = query(collection(db, 'blogs'), where('slug', '==', slug), limit(1));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) return null;
      const docData = querySnapshot.docs[0];
      return { id: docData.id, ...docData.data() };
    } catch (err) {
      console.error('getBlogPostBySlug error:', err);
      return null;
    }
  },

  async getBanks() {
    try {
      const q = query(collection(db, 'banks'), where('active', '==', true));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.error('getBanks error:', err);
      return [];
    }
  },

  async getSliderItems() {
    try {
      const querySnapshot = await getDocs(collection(db, 'slider'));
      const items: any[] = querySnapshot.docs
        .map(doc => ({ id: doc.id, ...(doc.data() as Record<string, any>) }))
        .filter((item: any) => !item.id.startsWith('hero_settings_') && item.active !== false);
      items.sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
      return items;
    } catch (err) {
      console.error('getSliderItems error:', err);
      return [];
    }
  },

  async getPricing() {
    try {
      const pricingSnap = await getDoc(doc(db, 'settings', 'pricing'));
      if (pricingSnap.exists()) {
        return pricingSnap.data();
      }
      return null;
    } catch (err) {
      console.error('getPricing error:', err);
      return null;
    }
  }
};
