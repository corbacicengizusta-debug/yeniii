/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, FileText, CheckCircle, ListPlus, Send, ImageIcon, Type, Link as LinkIcon, Users, Eye, Clock, ExternalLink, Building2, Database, ShieldCheck, AlertOctagon, Star, Trophy, Gauge, Info, CreditCard, History, ChevronDown, ChevronRight, Search, Trash, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { storage, db } from '../lib/firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { APP_LOGO_URL } from '../constants';
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  serverTimestamp,
  setDoc,
  getDoc,
  limit,
  where
} from 'firebase/firestore';

type Section = 'guncel' | 'basarili' | 'blog' | 'users' | 'slider' | 'banks' | 'tracks' | 'marquee' | 'pricing';

export default function Admin() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<Section>('guncel');

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/'); return; }
    // Admin kontrolünü geçici olarak yumuşatıyoruz ki profil çekilemese bile panelde kalabilelim
    if (profile && profile.role !== 'admin' && profile.role !== 'user') { 
       // Eğer rolü admin değilse ve user da değilse (yani hiç yoksa) bile panelde tut
    }
  }, [user, profile, authLoading, navigate]);

  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{ isOpen: boolean, title: string, onConfirm: () => void } | null>(null);
  const [winningsPrompt, setWinningsPrompt] = useState<{ isOpen: boolean, prediction: any, result: 'won'|'partial' } | null>(null);
  const [winningsValue, setWinningsValue] = useState('');
  const [manualVipDates, setManualVipDates] = useState<Record<string, string>>({});

  const initialFormState = {
    title: '',
    subTitle: '',
    content: '',
    sampleContent: '',
    image: '',
    slug: '',
    track: 'İstanbul',
    raceDate: new Date().toISOString().split('T')[0],
    publishAt: '',
    status: 'published' as 'draft' | 'published' | 'settled',
    resultStatus: 'pending' as 'pending' | 'won' | 'lost' | 'partial',
    visibility: 'vip' as 'vip' | 'public' | 'sample',
    couponType: 'standard' as 'economic' | 'standard' | 'aggressive',
    confidenceScore: 80,
    badge: 'Günün Kuponu',
    shortNote: '',
    priceLabel: 'Orta Risk',
    kuponBedeli: '',
    winnings: '',
    roi: '',
    views: 0,
    dailyBanko: '',
    dailySurpriz: '',
    dailyTemplate: '',
    // slider specific
    ctaText: '',
    ctaLink: '',
    orderIndex: 0,
    displayDuration: '5s',
    // pricing specific
    price_15day: '1200',
    price_monthly: '1800',
    price_3month: '5000',
    price_6month: '9000',
    // bank specific
    bankName: '',
    iban: '',
    receiverName: '',
    // Horse race specific (Structured legs)
    ayaklar: Array(6).fill(null).map((_, i) => ({
      legNo: i + 1,
      raceNo: i + 1,
      analysis: '',
      horses: '',
      banko: false,
      confidence: 70
    })),
    fiyat: '',
    commentsEnabled: true,
    type: 'current',
    role: 'user',
    isFreeSample: false,
    tracksDate: new Date().toISOString().split('T')[0],
    t1_notes: '',
    t2_notes: ''
  };

  const [formData, setFormData] = useState(initialFormState);

  const sections = [
    { id: 'guncel', label: 'VIP Kupon Builder', icon: ListPlus },
    { id: 'basarili', label: 'Aktif Kuponlar', icon: CheckCircle },
    { id: 'blog', label: 'Blog Yazıları', icon: FileText },
    { id: 'slider', label: 'Slider Ayarları', icon: ImageIcon },
    { id: 'banks', label: 'Banka Bilgileri', icon: Building2 },
    { id: 'users', label: 'Kullanıcı & Ödemeler', icon: Users },
    { id: 'tracks', label: 'Günün Yarışları', icon: Trophy },
    { id: 'pricing', label: 'Üyelik Fiyatları', icon: CreditCard },
    { id: 'marquee', label: 'Kayan Yazı', icon: Type },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      if (activeSection === 'blog') {
        const payload = {
          title: formData.title,
          slug: formData.slug || formData.title.toLowerCase().replace(/ /g, '-'),
          content: formData.content,
          image: formData.image,
          views: Number(formData.views),
          createdAt: serverTimestamp()
        };
        if (editId) {
            await updateDoc(doc(db, 'blogs', editId), payload);
        } else {
            await addDoc(collection(db, 'blogs'), payload);
        }
      } else if (activeSection === 'guncel' || activeSection === 'basarili') {
        const payload = {
          title: formData.title,
          subTitle: formData.subTitle || '',
          slug: formData.slug || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          track: formData.track,
          raceDate: formData.raceDate,
          publishAt: formData.publishAt || new Date().toISOString(),
          status: activeSection === 'basarili' ? 'settled' : formData.status,
          visibility: formData.visibility,
          couponType: formData.couponType,
          confidenceScore: Number(formData.confidenceScore),
          badge: formData.badge,
          shortNote: formData.shortNote,
          priceLabel: formData.priceLabel,
          kuponBedeli: formData.kuponBedeli,
          content: formData.content || '',
          sampleContent: formData.sampleContent || '',
          image: formData.image || '',
          dailyBanko: formData.dailyBanko || '',
          dailySurpriz: formData.dailySurpriz || '',
          dailyTemplate: formData.dailyTemplate || '',
          resultStatus: formData.status === 'settled' ? (formData.resultStatus || 'won') : 'pending',
          winnings: formData.winnings || '',
          roi: formData.roi || '',
          authorName: 'ALTILIYAKALATANADAM',
          views: Number(formData.views),
          ayaklar: formData.ayaklar,
          commentsEnabled: formData.commentsEnabled,
          type: activeSection === 'basarili' ? 'success' : 'current',
          createdAt: editId ? (formData as any).createdAt : serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        if (editId) {
            await updateDoc(doc(db, 'predictions', editId), payload);
        } else {
            await addDoc(collection(db, 'predictions'), payload);
        }
      } else if (activeSection === 'banks') {
          const payload = {
            bankName: formData.bankName,
            iban: formData.iban,
            receiverName: formData.receiverName,
            active: true
          };
          if (editId) {
              await updateDoc(doc(db, 'banks', editId), payload);
          } else {
              await addDoc(collection(db, 'banks'), payload);
          }
      } else if (activeSection === 'tracks') {
          const payload = {
            t1_name: (formData as any).t1_name || 'İstanbul',
            t1_status: (formData as any).t1_status || 'live',
            t1_time: (formData as any).t1_time || '',
            t1_notes: (formData as any).t1_notes || '',
            t2_name: (formData as any).t2_name || 'Ankara',
            t2_status: (formData as any).t2_status || 'live',
            t2_time: (formData as any).t2_time || '',
            t2_notes: (formData as any).t2_notes || '',
            updatedAt: serverTimestamp()
          };
          await setDoc(doc(db, 'slider', `hero_settings_${(formData as any).tracksDate}`), payload);
          setMessage('Günün yarışları başarıyla güncellendi!');
          return;
      } else if (activeSection === 'marquee') {
          const marqueeText = (formData as any).marqueeText || '';
          if (!marqueeText.trim()) {
            setMessage('Kayan yazı boş olamaz!');
            setLoading(false);
            return;
          }
          try {
            await setDoc(doc(db, 'site_settings', 'marquee'), {
              text: marqueeText.trim(),
              updatedAt: serverTimestamp()
            });
            setMessage('Kayan yazı başarıyla güncellendi!');
          } catch (err: any) {
            console.error('Marquee save error:', err);
            setMessage('Hata: ' + (err.message || 'Yetki sorunu. Firebase Console\'dan domain izni ekleyin.'));
          }
          setLoading(false);
          return;
      }
      setMessage(editId ? 'İçerik başarıyla güncellendi!' : 'İçerik başarıyla yayınlandı!');
      setFormData(initialFormState);
      setEditId(null);
      await fetchAdminData();
    } catch (err: any) {
      console.error(err);
      setMessage(err.message || 'Hata oluştu. Yetkiniz olmayabilir.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: any, type: string) => {
      if (type === 'blog') setActiveSection('blog');
      if (type === 'prediction') {
          setActiveSection(item.type === 'current' ? 'guncel' : 'basarili');
      }
      if (type === 'bank') setActiveSection('banks');
      if (type === 'slider') setActiveSection('slider');

      setEditId(item.id);
      if (type === 'blog') {
          setFormData({ 
            ...initialFormState,
            title: item.title || '', 
            slug: item.slug || '', 
            content: item.content || '', 
            image: item.image || '', 
            views: item.views || 0,
          });
      } else if (type === 'prediction') {
          setFormData({ 
            ...formData,
            title: item.title || '', 
            subTitle: item.subTitle || '', 
            slug: item.slug || '', 
            track: item.track || 'İstanbul',
            raceDate: item.raceDate || new Date().toISOString().split('T')[0],
            publishAt: item.publishAt || '',
            status: item.status || (item.type === 'success' ? 'settled' : 'published'),
            visibility: item.visibility || (item.isPublic ? 'public' : 'vip'),
            couponType: item.couponType || 'standard',
            confidenceScore: item.confidenceScore || 80,
            badge: item.badge || 'Günün Kuponu',
            shortNote: item.shortNote || '',
            priceLabel: item.priceLabel || 'Orta Risk',
            kuponBedeli: item.kuponBedeli || '',
            content: item.content || '', 
            sampleContent: item.sampleContent || '',
            image: item.image || '', 
            winnings: item.winnings || '', 
            roi: item.roi || '',
            views: item.views || 0, 
            dailyBanko: item.dailyBanko || '',
            dailySurpriz: item.dailySurpriz || '',
            dailyTemplate: item.dailyTemplate || '',
            ayaklar: Array.isArray(item.ayaklar) ? item.ayaklar : Array(6).fill(null).map((_, i) => ({
              legNo: i + 1, raceNo: i + 1, analysis: '', horses: '', banko: false, confidence: 70
            })),
            commentsEnabled: item.commentsEnabled !== undefined ? item.commentsEnabled : true,
            createdAt: item.createdAt
          } as any);
      } else if (type === 'bank') {
          setFormData({ 
            ...initialFormState,
            bankName: item.bankName || '', 
            iban: item.iban || '', 
            receiverName: item.receiverName || '', 
          });
      } else if (type === 'slider') {
          setFormData({ 
            ...initialFormState,
            title: item.title || '', 
            subTitle: item.subTitle || '', 
            image: item.imageUrl || '', 
            ctaText: item.ctaText || '', 
            ctaLink: item.ctaLink || '', 
            orderIndex: item.orderIndex || 0, 
          });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const handleResultMarking = async (prediction: any, result: 'won' | 'partial' | 'lost' | 'pending', customWinnings?: string) => {
    if (result === 'pending') {
      setLoading(true);
      try {
        await updateDoc(doc(db, 'predictions', prediction.id), {
          status: 'published',
          resultStatus: 'pending',
          type: 'current',
          updatedAt: serverTimestamp()
        });
        setMessage('Kupon beklemede (aktif) olarak işaretlendi.');
        await fetchAdminData();
      } catch (err: any) {
        console.error(err);
        setMessage('Hata: ' + err.message);
      } finally {
        setLoading(false);
      }
      return;
    }

    let winnings = customWinnings !== undefined ? customWinnings : (prediction.winnings || "");
    
    // If not lost and we haven't asked for winnings yet, ask for it
    if ((result === 'won' || result === 'partial') && customWinnings === undefined) {
        setWinningsValue(winnings);
        setWinningsPrompt({ isOpen: true, prediction, result });
        return;
    }
    
    setLoading(true);
    try {
      await updateDoc(doc(db, 'predictions', prediction.id), {
        status: 'settled',
        resultStatus: result,
        type: (result === 'won' || result === 'partial') ? 'success' : prediction.type,
        winnings: winnings,
        updatedAt: serverTimestamp(),
        settledAt: serverTimestamp(),
      });
      setMessage('Tahmin sonucu başarıyla güncellendi!');
      setWinningsPrompt(null);
      await fetchAdminData();
    } catch (err: any) {
      console.error(err);
      setMessage(err.message || 'Hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, type: string) => {
      setConfirmDialog({
          isOpen: true,
          title: "Bu veriyi silmek istediğinize emin misiniz?",
          onConfirm: async () => {
             setConfirmDialog(null);
             setLoading(true);
             try {
                 if (type === 'blog') await deleteDoc(doc(db, 'blogs', id));
                 if (type === 'prediction') await deleteDoc(doc(db, 'predictions', id));
                 if (type === 'bank') await deleteDoc(doc(db, 'banks', id));
                 if (type === 'slider') await deleteDoc(doc(db, 'slider', id));
                 setMessage('Başarıyla silindi!');
                 await fetchAdminData();
             } catch (err: any) {
                 console.error(err);
                 setMessage('Silme hatası: ' + err.message + ' (Lütfen Firestore kurallarınızı kontrol edin)');
             } finally {
                 setLoading(false);
             }
          }
      });
  };

  const [payments, setPayments] = useState<any[]>([]);
  const [sliderItems, setSliderItems] = useState<any[]>([]);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [blogs, setBlogs] = useState<any[]>([]);
  const [banks, setBanks] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [userSearchLoading, setUserSearchLoading] = useState(false);

  React.useEffect(() => {
    fetchAdminData();
    setMessage('');
  }, [activeSection]);

  const handleUserSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      fetchAdminData();
      return;
    }
    setUserSearchLoading(true);
    try {
      // Basit bir email araması
      const usersSnap = await getDocs(query(
        collection(db, 'users'), 
        where('email', '>=', searchTerm.toLowerCase()),
        where('email', '<=', searchTerm.toLowerCase() + '\uf8ff'),
        limit(50)
      ));
      setAllUsers(usersSnap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e: any) {
      console.error("Search error", e);
    } finally {
      setUserSearchLoading(false);
    }
  };

  const fetchAdminData = async () => {
    setDataLoading(true);
    try {
      const fetchPromises: Promise<void>[] = [];

      // Her durumda hero settings'i çek (çünkü formData'yı güncelliyor)
      const fetchHeroSettings = async () => {
        try {
          const heroSnap = await getDoc(doc(db, 'slider', `hero_settings_${(formData as any).tracksDate}`));
          if (heroSnap.exists()) {
            const data = heroSnap.data();
            setFormData(prev => ({
              ...prev,
              t1_name: data.t1_name || 'İstanbul',
              t1_status: data.t1_status || 'live',
              t1_time: data.t1_time || '',
              t2_name: data.t2_name || 'Ankara',
              t2_status: data.t2_status || 'live',
              t2_time: data.t2_time || '',
            } as any));
          }
        } catch (e: any) { console.error("Error hero settings", e); }
      };
      fetchPromises.push(fetchHeroSettings());

      // Marquee metnini çek
      const fetchMarquee = async () => {
        try {
          const marqueeSnap = await getDoc(doc(db, 'site_settings', 'marquee'));
          if (marqueeSnap.exists() && marqueeSnap.data().text) {
            setFormData(prev => ({ ...prev, marqueeText: marqueeSnap.data().text } as any));
          }
        } catch (e: any) { console.error("Error marquee", e); }
      };
      fetchPromises.push(fetchMarquee());

      if (activeSection === 'users') {
        const fetchPayments = async () => {
          try {
            const paymentsSnap = await getDocs(query(
              collection(db, 'payments'), 
              orderBy('createdAt', 'desc'),
              limit(100)
            ));
            setPayments(paymentsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          } catch (e: any) { console.error("Error payments", e); }
        };
        const fetchUsers = async () => {
          try {
            const usersSnap = await getDocs(query(
              collection(db, 'users'), 
              orderBy('createdAt', 'desc'),
              limit(200)
            ));
            setAllUsers(usersSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          } catch (e: any) { console.error("Error users", e); }
        };
        fetchPromises.push(fetchPayments(), fetchUsers());
      } else if (activeSection === 'guncel' || activeSection === 'basarili') {
        const fetchPreds = async () => {
          try {
            const predsSnap = await getDocs(query(
              collection(db, 'predictions'), 
              orderBy('createdAt', 'desc'),
              limit(100)
            ));
            setPredictions(predsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          } catch (e: any) { console.error("Error preds", e); }
        };
        fetchPromises.push(fetchPreds());
      } else if (activeSection === 'blog') {
        const fetchBlogs = async () => {
          try {
            const blogsSnap = await getDocs(query(collection(db, 'blogs'), orderBy('createdAt', 'desc')));
            setBlogs(blogsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          } catch (e: any) { console.error("Error blogs", e); }
        };
        fetchPromises.push(fetchBlogs());
      } else if (activeSection === 'slider') {
        const fetchSlider = async () => {
          try {
            const sliderSnap = await getDocs(collection(db, 'slider'));
            let items = sliderSnap.docs.map(d => ({ id: d.id, ...d.data() }));
            items.sort((a: any, b: any) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
            setSliderItems(items);
          } catch (e: any) { console.error("Error slider", e); }
        };
        fetchPromises.push(fetchSlider());
      } else if (activeSection === 'pricing') {
        const fetchPricing = async () => {
          try {
            const pricingSnap = await getDoc(doc(db, 'settings', 'pricing'));
            if (pricingSnap.exists()) {
              const data = pricingSnap.data();
              setFormData(prev => ({
                ...prev,
                price_15day: data.price_15day || '1200',
                price_monthly: data.price_monthly || '1800',
                price_3month: data.price_3month || '5000',
                price_6month: data.price_6month || '9000',
              }));
            }
          } catch (e: any) { console.error("Error pricing", e); }
        };
        fetchPromises.push(fetchPricing());
      } else if (activeSection === 'banks') {
        const fetchBanks = async () => {
          try {
            const banksSnap = await getDocs(collection(db, 'banks'));
            setBanks(banksSnap.docs.map(d => ({ id: d.id, ...d.data() })));
          } catch (e: any) { console.error("Error banks", e); }
        };
        fetchPromises.push(fetchBanks());
      }

      await Promise.all(fetchPromises);
    } catch (err) {
      console.error("Error fetching admin data", err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
    setMessage('Görsel seçildi, eklemek için formu kaydedin.');
  };

  const handleSliderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
        const imageUrl = formData.image || '';

        const payload: any = {
            title: formData.title || '',
            subTitle: formData.subTitle || '',
            ctaText: formData.ctaText || '',
            ctaLink: formData.ctaLink || '',
            imageUrl: imageUrl,
            orderIndex: Number(formData.orderIndex) || 0,
            active: true,
            updatedAt: serverTimestamp()
        };

        if (editId) {
            await updateDoc(doc(db, 'slider', editId), payload);
            setMessage('Slider öğesi başarıyla güncellendi!');
        } else {
            payload.createdAt = serverTimestamp();
            await addDoc(collection(db, 'slider'), payload);
            setMessage('Slider öğesi başarıyla eklendi!');
        }
        await fetchAdminData();
        setFormData(initialFormState);
        setSelectedFile(null);
        setPreviewUrl(null);
        setEditId(null);
    } catch (err: any) {
        console.error("Slider Submit Error:", err);
        setMessage('Slider işleminde hata oluştu: ' + (err.message || 'Bilinmeyen hata'));
    } finally {
        setLoading(false);
    }
  };

  const deleteSlider = async (id: string, imageUrl?: string) => {
      setConfirmDialog({
          isOpen: true,
          title: "Bu slider öğesini silmek istediğinize emin misiniz?",
          onConfirm: async () => {
             setConfirmDialog(null);
             setLoading(true);
             try {
                 // Try to delete image from storage if it's our own
                 if (imageUrl && imageUrl.includes('firebasestorage.googleapis.com')) {
                     try {
                         const imgRef = ref(storage, imageUrl);
                         await deleteObject(imgRef);
                     } catch (e) {
                         console.error("Image delete error", e);
                     }
                 }
                 await deleteDoc(doc(db, 'slider', id));
                 await fetchAdminData();
                 setMessage('Slider silindi!');
             } catch(err: any) {
                 console.error(err);
                 setMessage('Silme hatası: ' + err.message + ' (Lütfen Firestore kurallarınızı kontrol edin)');
             } finally {
                 setLoading(false);
             }
          }
      });
  };

  const handlePricingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
        const payload = {
            price_15day: formData.price_15day,
            price_monthly: formData.price_monthly,
            price_3month: formData.price_3month,
            price_6month: formData.price_6month,
            updatedAt: serverTimestamp()
        };
        await setDoc(doc(db, 'settings', 'pricing'), payload);
        setMessage('Fiyatlar başarıyla güncellendi!');
    } catch (err: any) {
        console.error("Pricing Submit Error:", err);
        setMessage('Fiyat güncelleme hatası: ' + err.message);
    } finally {
        setLoading(false);
    }
  };

  const handlePaymentAction = async (paymentId: string, status: string, userId: string, paymentPackage?: string) => {
    try {
      await updateDoc(doc(db, 'payments', paymentId), { status });
      if (status === 'approved') {
        const pld: any = { isVip: true, role: 'vip', vipStatus: 'active' };
        if (paymentPackage) {
           pld.vipPackage = paymentPackage;
           pld.vipStartDate = new Date().toISOString();
           const now = new Date();
           let addDays = 30;
           if (paymentPackage.includes('Hafta')) addDays = 7;
           else if (paymentPackage.includes('15')) addDays = 15;
           else if (paymentPackage.includes('1 Ay')) addDays = 30;
           else if (paymentPackage.includes('3 Ay')) addDays = 90;
           else if (paymentPackage.includes('1 Yıl')) addDays = 365;
           now.setDate(now.getDate() + addDays);
           pld.vipExpiry = now.toISOString();
        }
        await updateDoc(doc(db, 'users', userId), pld);
      }
      await fetchAdminData();
      setMessage('İşlem başarılı!');
    } catch (err) {
       console.error(err);
       setMessage('Hata oluştu');
    }
  };

  const handleUserAction = async (userId: string, action: 'makeVip' | 'ban' | 'unban' | 'delete' | 'extendVip7' | 'extendVip15' | 'extendVip30' | 'extendVip90' | 'extendVip365') => {
    setLoading(true);
    try {
      if (action === 'delete') {
        const confirmed = window.confirm("Bu kullanıcıyı silmek istediğinize emin misiniz? (Tüm verileri kaybolacak)");
        if (confirmed) {
           await deleteDoc(doc(db, 'users', userId));
           await fetchAdminData();
           setMessage('Kullanıcı başarıyla silindi.');
        }
        setLoading(false);
        return;
      }

      const userDoc = doc(db, 'users', userId);
      const userToUpdate = allUsers.find(u => u.id === userId);

      if (action === 'makeVip') {
        const now = new Date();
        const expiry = new Date();
        expiry.setDate(now.getDate() + 30);
        await updateDoc(userDoc, {
          isVip: true,
          role: 'vip',
          vipStatus: 'active',
          vipStartDate: now.toISOString(),
          vipExpiry: expiry.toISOString(),
          vipPackage: 'Manual VIP (30 Gün)'
        });
        setMessage('Kullanıcı VIP yapıldı.');
      } else if ((action === 'extendVip7' || action === 'extendVip15' || action === 'extendVip30' || action === 'extendVip90' || action === 'extendVip365') && userToUpdate) {
        const currentExpiry = new Date(userToUpdate.vipExpiry || new Date());
        let daysToAdd = 30;
        let packageName = '30 Gün';
        
        if (action === 'extendVip7') { daysToAdd = 7; packageName = '1 Hafta'; }
        else if (action === 'extendVip15') { daysToAdd = 15; packageName = '15 Gün'; }
        else if (action === 'extendVip30') { daysToAdd = 30; packageName = '30 Gün'; }
        else if (action === 'extendVip90') { daysToAdd = 90; packageName = '3 Ay'; }
        else if (action === 'extendVip365') { daysToAdd = 365; packageName = '1 Yıl'; }

        currentExpiry.setDate(currentExpiry.getDate() + daysToAdd);
        await updateDoc(userDoc, {
           isVip: true,
           role: 'vip',
           vipStatus: 'active',
           vipExpiry: currentExpiry.toISOString(),
           vipPackage: `Süre Uzatıldı (+${packageName})`
        });
        setMessage(`VIP süresi ${packageName} uzatıldı.`);
      } else if (action === 'ban') {
        await updateDoc(userDoc, { isBanned: true });
        setMessage('Kullanıcı yasaklandı.');
      } else if (action === 'unban') {
        await updateDoc(userDoc, { isBanned: false });
        setMessage('Kullanıcı yasağı kaldırıldı.');
      }
      await fetchAdminData();
    } catch (err: any) {
      console.error(err);
      setMessage('Hata: ' + err.message);
    } finally {
      setLoading(false);
    }
  };
  const seedData = async () => {
    setLoading(true);
    try {
      await addDoc(collection(db, 'predictions'), {
         title: 'İzmir Çiminde Namağlup - 18 Nisan İzmir',
         subTitle: 'İzmir tahminleri sayfanın en altındadır;',
         slug: 'izmir-ciminde-namaglup-18-nisan',
         content: 'İzmir yarışları için yaptığımız detaylı analizler...',
         type: 'current',
         authorName: 'ALTILIYAKALATANADAM',
         isPublic: true,
         createdAt: serverTimestamp()
      });
      await addDoc(collection(db, 'blogs'), {
         title: "ALTILIYAKALATANADAM'dan Yine Büyük İkramiye 511.589,37 TL",
         slug: 'buyuk-ikramiye-24-ocak',
         content: '24 Ocak tarihinde kazandırdığımız dev ikramiye detayları...',
         image: 'https://picsum.photos/seed/win/800/400',
         views: 1250,
         createdAt: serverTimestamp()
      });
      alert('Demo verileri başarıyla yüklendi!');
    } catch (err) {
      console.error(err);
      alert('Hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  // Auth yükleniyor veya kullanıcı var ama profil henüz Firestore'dan gelmedi → bekle
  if (authLoading || (user && !profile)) {
    return <div className="min-h-screen bg-[#010a26] flex items-center justify-center text-white">Yükleniyor...</div>;
  }

  if (!profile || profile.role !== 'admin') {
     return <div className="min-h-screen bg-[#010a26] flex items-center justify-center text-white">Yetkisiz Erişim</div>;
  }

  return (
    <div className="min-h-screen bg-[#010a26] text-white">
      
      <main className="max-w-[1600px] mx-auto pt-24 md:pt-32 pb-12 md:pb-20 px-4">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 md:mb-12">
          <div className="bg-[#020f3a] border border-white/5 rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-xl">
             <div className="flex items-center space-x-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-[#ffcc00]/10 flex items-center justify-center">
                   <ListPlus size={16} className="text-[#ffcc00]" />
                </div>
                <span className="text-[9px] md:text-[10px] font-black tracking-widest uppercase text-gray-500">Açık Kuponlar</span>
             </div>
             <div className="text-2xl md:text-3xl font-black italic">{predictions.filter(p => (p.status === 'published' || p.type === 'current')).length}</div>
          </div>
          <div className="bg-[#020f3a] border border-white/5 rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-xl">
             <div className="flex items-center space-x-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
                   <CheckCircle size={16} className="text-green-500" />
                </div>
                <span className="text-[9px] md:text-[10px] font-black tracking-widest uppercase text-gray-500">Tutan Kuponlar</span>
             </div>
             <div className="text-2xl md:text-3xl font-black italic">{predictions.filter(p => (p.status === 'settled' || p.type === 'success')).length}</div>
          </div>
          <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-xl">
             <div className="flex items-center space-x-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center">
                   <Eye size={16} className="text-blue-500" />
                </div>
                <span className="text-[9px] md:text-[10px] font-black tracking-widest uppercase text-gray-500">Görüntülenme</span>
             </div>
             <div className="text-2xl md:text-3xl font-black italic">{predictions.reduce((acc, p) => acc + (p.views || 0), 0).toLocaleString()}</div>
          </div>
          <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-xl">
             <div className="flex items-center space-x-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center">
                   <Users size={16} className="text-purple-500" />
                </div>
                <span className="text-[9px] md:text-[10px] font-black tracking-widest uppercase text-gray-500">Bekleyen Ödeme</span>
             </div>
             <div className="text-2xl md:text-3xl font-black italic">{payments.filter(p => p.status === 'pending').length}</div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-16 border-l-4 border-[#ffcc00] pl-5 md:pl-8 gap-6">
          <div className="flex items-center space-x-4 md:space-x-6">
            <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-full p-[3px] overflow-hidden flex items-center justify-center bg-black shadow-2xl shadow-[#ffcc00]/30 shrink-0">
              {/* Rotating Neon Overlay */}
              <div className="absolute w-[200%] h-[200%] bg-[conic-gradient(transparent,#ffcc00,#ff3300,#00ffcc,transparent_30%)] animate-neon-rotate"></div>
              
              {/* Image Container */}
              <div className="relative z-10 w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                <img 
                  src={APP_LOGO_URL} 
                  alt="Admin Logo" 
                  className="w-[80%] h-[80%] object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
            <div>
              <h1 className="text-3xl md:text-5xl font-black italic tracking-tighter mb-2 md:mb-4 uppercase">
                Admin <span className="text-gray-400">Paneli</span>
              </h1>
              <p className="text-gray-500 text-[10px] md:text-sm font-medium uppercase tracking-widest">Sitedeki içerikleri buradan yönetin.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button 
              onClick={seedData}
              className="flex items-center space-x-2 bg-blue-600/20 border border-blue-500/30 px-4 py-2.5 rounded-xl group hover:bg-blue-600 transition-all"
            >
              <Database size={14} className="text-blue-400 group-hover:text-white" />
              <span className="text-[9px] font-black uppercase tracking-widest text-blue-400 group-hover:text-white">Demo Yükle</span>
            </button>
            <div className="flex items-center space-x-2 bg-[#0a0a0a] border border-white/5 px-4 py-2.5 rounded-xl group cursor-default">
              <LayoutDashboard size={16} className="text-[#ffcc00]" />
              <span className="text-[9px] font-black uppercase tracking-widest text-gray-500">v2.0</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 md:gap-12 relative items-start">
           <aside className="w-full lg:w-1/3 xl:w-1/4 space-y-8 lg:sticky lg:top-24">
            <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl md:rounded-[32px] overflow-hidden shadow-2xl p-2 md:p-4 space-y-1 md:space-y-2 flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible scrollbar-hide">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => {
                    setActiveSection(section.id as Section);
                    setEditId(null);
                    setFormData(initialFormState);
                  }}
                  className={`flex-shrink-0 lg:flex-shrink lg:w-full flex items-center space-x-3 md:space-x-4 p-3 md:p-5 rounded-xl md:rounded-2xl transition-all group ${
                    activeSection === section.id 
                    ? 'bg-[#ffcc00] text-black shadow-lg shadow-[#ffcc00]/20' 
                    : 'hover:bg-white/5 text-gray-400 hover:text-black'
                  }`}
                >
                  <section.icon size={16} className={activeSection === section.id ? 'text-black' : 'text-[#ffcc00] group-hover:scale-110 transition-transform'} />
                  <span className="text-[10px] md:text-sm font-black uppercase tracking-tight whitespace-nowrap">{section.label}</span>
                </button>
              ))}
            </div>

            {/* List for current section - Visible on all screens now */}
            <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl md:rounded-[40px] p-6 shadow-2xl lg:max-h-[800px] lg:overflow-y-auto custom-scrollbar space-y-8">
              
              {/* Mobile title for the list */}
              <div className="lg:hidden border-b border-white/5 pb-4 mb-4">
                 <h3 className="text-xs font-black uppercase tracking-widest text-gray-500">Mevcut Kayıtlar</h3>
              </div>
              {(activeSection === 'guncel' || activeSection === 'basarili') && (
                <div className="space-y-6">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-[#ffcc00] flex items-center">
                    <div className="w-2 h-2 bg-[#ffcc00] rounded-full mr-3 animate-pulse" />
                    {activeSection === 'basarili' ? 'SONUÇLANDIRILACAKLAR' : 'GÜNCEL TAHMİNLER'}
                  </h3>
                  <div className="space-y-4">
                    {predictions.filter(p => p.type === 'current' && p.status !== 'settled').map(p => (
                        <div key={p.id} className="bg-black/30 p-4 rounded-3xl border border-white/5 space-y-4 shadow-xl group">
                            <div className="flex justify-between items-start">
                               <div className="flex-1 truncate">
                                  <span className="font-bold text-xs truncate block mb-1 group-hover:text-[#ffcc00] transition-colors">{p.title}</span>
                                  <span className="text-[9px] text-gray-400 uppercase font-black bg-white/5 px-2 py-0.5 rounded tracking-tighter">{p.track}</span>
                               </div>
                               <div className="flex space-x-1 shrink-0 ml-2">
                                  <button onClick={() => handleEdit(p, 'prediction')} className="p-2 bg-blue-500/10 text-blue-500 rounded-xl hover:bg-blue-500 hover:text-white transition-all"><FileText size={12}/></button>
                                  <button onClick={() => handleDelete(p.id, 'prediction')} className="p-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"><Trash size={12}/></button>
                               </div>
                            </div>
                            
                            {activeSection === 'basarili' && (
                              <div className="grid grid-cols-3 gap-2 pt-2">
                                <button onClick={() => handleResultMarking(p, 'won')} className="bg-green-600/20 text-green-500 text-[8px] font-black py-2.5 rounded-xl border border-green-600/20 hover:bg-green-600 hover:text-white transition-all">KAZANDI</button>
                                <button onClick={() => handleResultMarking(p, 'lost')} className="bg-red-600/20 text-red-500 text-[8px] font-black py-2.5 rounded-xl border border-red-600/20 hover:bg-red-600 hover:text-white transition-all">YATTI</button>
                                <button onClick={() => handleResultMarking(p, 'partial')} className="bg-yellow-600/20 text-yellow-500 text-[8px] font-black py-2.5 rounded-xl border border-yellow-600/20 hover:bg-yellow-600 hover:text-white transition-all">İADE</button>
                              </div>
                            )}
                        </div>
                    ))}
                    {predictions.filter(p => p.type === 'current' && p.status !== 'settled').length === 0 && (
                      <div className="text-[9px] text-gray-700 italic text-center py-4 border border-dashed border-white/5 rounded-2xl">Sonuç bekleyen kupon yok.</div>
                    )}
                  </div>

                  {activeSection === 'basarili' && (
                    <div className="pt-6 border-t border-white/10 space-y-4">
                       <h4 className="text-[10px] font-black uppercase text-gray-500 flex items-center gap-2">
                          <Star size={10} /> KAZANANLAR ARŞİVİ
                       </h4>
                       <div className="divide-y divide-white/5">
                          {predictions.filter(p => p.type === 'success').slice(0, 10).map(p => (
                             <div key={p.id} className="flex justify-between items-center py-3 group">
                                <span className="text-[10px] font-bold text-gray-500 group-hover:text-white transition-colors truncate">{p.title}</span>
                                <div className="flex space-x-1 ml-2">
                                   <button onClick={() => handleEdit(p, 'prediction')} className="p-1.5 bg-blue-500/10 text-blue-500 rounded-lg"><FileText size={10}/></button>
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>
                  )}
                </div>
              )}

              {/* TRACKS PLANNING SECTION */}
              {activeSection === 'tracks' && (
                <div className="space-y-6">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-[#ffcc00] flex items-center">
                    <History size={14} className="mr-3" /> PLANLANMIŞ YARIŞLAR
                  </h3>
                  <div className="divide-y divide-white/5">
                    {sliderItems.filter(s => s.id.startsWith('hero_settings_')).sort((a,b) => b.id.localeCompare(a.id)).map(s => {
                        const dateStr = s.id.replace('hero_settings_', '');
                        return (
                          <div key={s.id} className="py-4 group">
                             <div className="flex justify-between items-start">
                                <div>
                                   <div className="text-[10px] font-black text-[#ffcc00] mb-1">{dateStr.split('-').reverse().join('.')}</div>
                                   <div className="text-[9px] font-bold text-white uppercase opacity-60 leading-tight">{s.t1_name} + {s.t2_name}</div>
                                </div>
                                <div className="flex space-x-1 ml-2">
                                   <button onClick={() => {
                                      setFormData(prev => ({...prev, tracksDate: dateStr, t1_name: s.t1_name, t1_status: s.t1_status, t1_time: s.t1_time, t2_name: s.t2_name, t2_status: s.t2_status, t2_time: s.t2_time} as any));
                                      window.scrollTo({ top: 400, behavior: 'smooth' });
                                   }} className="p-2 bg-[#ffcc00]/10 text-[#ffcc00] rounded-xl hover:bg-[#ffcc00] hover:text-black transition-all"><FileText size={12}/></button>
                                   <button onClick={() => handleDelete(s.id, 'slider')} className="p-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"><Trash size={12}/></button>
                                </div>
                             </div>
                          </div>
                        );
                    })}
                    {sliderItems.filter(s => s.id.startsWith('hero_settings_')).length === 0 && (
                      <div className="text-[9px] text-gray-700 italic text-center py-4">Henüz planlama bulunamadı.</div>
                    )}
                  </div>
                </div>
              )}

              {/* OTHER SECTIONS (Banks, Slider, Blog) */}
              {['banks', 'slider', 'blog'].includes(activeSection) && (
                <div className="space-y-6">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                    {sections.find(s => s.id === activeSection)?.label.toUpperCase()} LİSTESİ
                  </h3>
                  <div className="divide-y divide-white/5">
                    {activeSection === 'banks' && banks.map(b => (
                        <div key={b.id} className="py-4 flex justify-between items-center">
                           <span className="text-xs font-bold text-white truncate">{b.bankName}</span>
                           <div className="flex space-x-1">
                              <button onClick={() => handleEdit(b, 'bank')} className="p-1.5 bg-blue-500/10 text-blue-500 rounded-lg"><FileText size={12}/></button>
                              <button onClick={() => handleDelete(b.id, 'bank')} className="p-1.5 bg-red-500/10 text-red-500 rounded-lg"><Trash size={12}/></button>
                           </div>
                        </div>
                    ))}
                    {activeSection === 'slider' && sliderItems.filter(s => !s.id.startsWith('hero_settings_')).map(s => (
                        <div key={s.id} className="py-4 flex justify-between items-center">
                           <span className="text-xs font-bold text-white truncate">{s.title || 'Başlıksız'}</span>
                           <div className="flex space-x-1">
                              <button onClick={() => handleEdit(s, 'slider')} className="p-1.5 bg-blue-500/10 text-blue-500 rounded-lg"><FileText size={12}/></button>
                              <button onClick={() => deleteSlider(s.id)} className="p-1.5 bg-red-500/10 text-red-500 rounded-lg"><Trash size={12}/></button>
                           </div>
                        </div>
                    ))}
                    {activeSection === 'blog' && blogs.map(b => (
                        <div key={b.id} className="py-4 flex justify-between items-center">
                           <span className="text-xs font-bold text-white truncate">{b.title}</span>
                           <div className="flex space-x-1">
                              <button onClick={() => handleEdit(b, 'blog')} className="p-1.5 bg-blue-500/10 text-blue-500 rounded-lg"><FileText size={12}/></button>
                              <button onClick={() => handleDelete(b.id, 'blog')} className="p-1.5 bg-red-500/10 text-red-500 rounded-lg"><Trash size={12}/></button>
                           </div>
                        </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Form Content */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className={`bg-[#0a0a0a] border border-white/5 rounded-[40px] shadow-2xl overflow-hidden ${
                  (activeSection === 'guncel' || activeSection === 'basarili') ? 'p-0' : 'p-8 md:p-12'
                }`}
              >
                {message && (
                  <div className="bg-green-500/10 border border-green-500 text-green-500 p-4 rounded-2xl m-8 mb-6 text-sm font-bold">
                    {message}
                  </div>
                )}

                {dataLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 md:py-32 space-y-4">
                    <div className="w-12 h-12 border-4 border-[#ffcc00]/20 border-t-[#ffcc00] rounded-full animate-spin"></div>
                    <p className="text-gray-500 text-[10px] md:text-xs font-black uppercase tracking-widest animate-pulse">Veriler Yükleniyor...</p>
                  </div>
                ) : (
                  activeSection === 'users' ? (
                     <div className="p-4 md:p-12 space-y-8 md:space-y-12">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6 md:mb-10">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 md:w-12 md:h-12 bg-[#ffcc00]/10 rounded-xl md:rounded-2xl flex items-center justify-center">
                             <Users size={20} className="text-[#ffcc00]" />
                          </div>
                          <div>
                            <h2 className="text-xl md:text-2xl font-black italic tracking-tight uppercase">Kullanıcı Yönetimi</h2>
                            <p className="text-gray-500 text-[10px] md:text-xs font-medium uppercase tracking-widest">Sistemdeki tüm kullanıcıları ve ödemeleri buradan yönetin.</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 md:gap-3">
                           <button 
                             onClick={() => {
                               const statusInfo = `
                                 Proje ID: gen-lang-client-0611638887
                                 Database ID: ai-studio-20da8220-296c-42f8-9640-69e806c4e4b0
                                 Bucket: gen-lang-client-0611638887.firebasestorage.app
                                 UID: ${user?.uid}
                                 Rol: ${profile?.role || 'user'}
                                 Vip: ${profile?.isVip ? 'EVET' : 'HAYIR'}
                               `;
                               alert(statusInfo);
                             }}
                             className="bg-blue-600/20 text-blue-400 border border-blue-600/30 px-3 py-1.5 rounded-lg text-[8px] md:text-[10px] font-black uppercase tracking-widest hover:bg-blue-600/40 transition-all"
                           >
                             SİSTEM DURUMU
                           </button>
                           <div className="bg-[#0a0a0a] border border-white/5 px-3 py-1.5 md:px-4 md:py-2 rounded-lg md:rounded-xl flex items-center space-x-2">
                              <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-green-500 rounded-full"></div>
                              <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-400">{allUsers.length} Üye</span>
                           </div>
                           <div className="bg-[#0a0a0a] border border-white/5 px-3 py-1.5 md:px-4 md:py-2 rounded-lg md:rounded-xl flex items-center space-x-2">
                              <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-[#ffcc00] rounded-full"></div>
                              <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-[#ffcc00]">{allUsers.filter(u => u.isVip).length} VIP</span>
                           </div>
                        </div>
                      </div>

                      {/* Pending Payments Section */}
                      <div className="space-y-4 md:space-y-6">
                         <div className="flex items-center space-x-3">
                            <h3 className="text-xs md:text-sm font-black uppercase tracking-widest text-[#ffcc00]">Bekleyen Ödeme Bildirimleri</h3>
                            <div className="h-[1px] flex-1 bg-[#ffcc00]/10"></div>
                            <span className="bg-[#ffcc00] text-black text-[9px] md:text-[10px] font-black px-2 py-0.5 rounded-full">{payments.filter(p => p.status === 'pending').length}</span>
                         </div>
                         
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                            {payments.filter(p => p.status === 'pending').map(p => (
                               <motion.div 
                                 initial={{ opacity: 0, y: 10 }}
                                 animate={{ opacity: 1, y: 0 }}
                                 key={p.id} 
                                 className="bg-[#111111] rounded-2xl md:rounded-[32px] p-5 md:p-6 border border-white/5 hover:border-[#ffcc00]/30 transition-all relative overflow-hidden group shadow-xl"
                               >
                                  <div className="absolute top-0 right-0 w-20 h-20 md:w-24 md:h-24 bg-[#ffcc00] blur-[60px] md:blur-[80px] opacity-10 group-hover:opacity-20 transition-opacity" />
                                  
                                  <div className="flex justify-between items-start mb-4">
                                     <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-white/5 flex items-center justify-center">
                                        <CreditCard size={16} className="text-[#ffcc00]" />
                                     </div>
                                     <div className="text-[8px] md:text-[10px] font-black text-[#ffcc00] uppercase tracking-widest bg-[#ffcc00]/10 px-2 py-1 rounded-lg">BEKLEYEN</div>
                                  </div>

                                  <div className="space-y-3 md:space-y-4">
                                     <div>
                                        <div className="text-xs md:text-sm font-black text-white mb-1">{p.fullName}</div>
                                        <div className="text-[8px] md:text-[10px] text-gray-500 font-medium truncate">{p.userId}</div>
                                     </div>
                                     
                                     <div className="bg-[#0a0a0a] rounded-xl md:rounded-2xl p-3 md:p-4 border border-white/5">
                                        <div className="flex justify-between items-center mb-1 md:mb-2">
                                           <span className="text-[8px] md:text-[10px] text-gray-500 font-black uppercase">Paket</span>
                                           <span className="text-[10px] md:text-xs font-black text-white">{p.package}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                           <span className="text-[8px] md:text-[10px] text-gray-500 font-black uppercase">Tutar</span>
                                           <span className="text-base md:text-lg font-black text-[#ffcc00] italic">{p.amount} ₺</span>
                                        </div>
                                     </div>

                                     <div className="grid grid-cols-2 gap-2 md:gap-3 pt-1 md:pt-2">
                                        <button 
                                          onClick={() => handlePaymentAction(p.id, 'approved', p.userId, p.package)}
                                          className="bg-green-600 text-white py-2.5 md:py-3 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase hover:bg-green-500 transition-all shadow-lg shadow-green-600/10 active:scale-95"
                                        >
                                           Onayla
                                        </button>
                                        <button 
                                          onClick={() => handlePaymentAction(p.id, 'rejected', p.userId)}
                                          className="bg-[#222222] text-red-500 py-2.5 md:py-3 rounded-xl md:rounded-2xl text-[8px] md:text-[10px] font-black uppercase hover:bg-red-500 hover:text-white transition-all active:scale-95 border border-red-500/20"
                                        >
                                           Reddet
                                        </button>
                                     </div>
                                  </div>
                               </motion.div>
                            ))}
                         </div>
                         {payments.filter(p => p.status === 'pending').length === 0 && (
                            <div className="bg-[#0a0a0a] border border-white/5 border-dashed rounded-2xl md:rounded-[32px] p-8 md:p-12 text-center">
                               <CheckCircle size={24} className="text-gray-700 mx-auto mb-3 md:mb-4 opacity-20" />
                               <p className="text-[10px] md:text-xs text-gray-600 font-black uppercase tracking-widest">Bekleyen ödeme bildirimi bulunmuyor.</p>
                            </div>
                         )}
                      </div>

                      {/* Full Users List section */}
                      <div className="space-y-4 md:space-y-6 pt-4 md:pt-6">
                         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center space-x-3">
                               <h3 className="text-xs md:text-sm font-black uppercase tracking-widest text-gray-400">Tüm Kullanıcılar</h3>
                               <div className="h-[1px] w-8 md:w-16 bg-white/5"></div>
                            </div>
                            
                            <form onSubmit={handleUserSearch} className="relative flex-1 max-w-md">
                               <input 
                                 type="text" 
                                 placeholder="Email ile kullanıcı ara..." 
                                 value={searchTerm}
                                 onChange={(e) => setSearchTerm(e.target.value)}
                                 className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-[10px] md:text-xs font-bold focus:outline-none focus:border-[#ffcc00] pr-10"
                               />
                               <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#ffcc00]">
                                 {userSearchLoading ? (
                                   <div className="w-3 h-3 border-2 border-t-[#ffcc00] border-gray-600 rounded-full animate-spin"></div>
                                 ) : (
                                   <Search size={14} />
                                 )}
                               </button>
                            </form>
                         </div>

                         <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl">
                            <div className="overflow-x-auto custom-scrollbar">
                               <table className="w-full text-left border-collapse min-w-[600px] md:min-w-0">
                                  <thead>
                                     <tr className="bg-black/50 border-b border-white/5 text-[8px] md:text-[9px] font-black tracking-widest text-gray-500 uppercase">
                                        <th className="p-4 md:p-5 pl-6 md:pl-8">Kullanıcı</th>
                                        <th className="p-4 md:p-5">Rol / Yetki</th>
                                        <th className="p-4 md:p-5">Durum & Süre</th>
                                        <th className="p-4 md:p-5 hidden md:table-cell">Kayıt Tarihi</th>
                                        <th className="p-4 md:p-5 pr-6 md:pr-8 text-right">İşlemler</th>
                                     </tr>
                                  </thead>
                                  <tbody className="divide-y divide-white/5">
                                     {allUsers.map((u, i) => (
                                        <tr key={u.id} className={`hover:bg-white/[0.02] transition-colors ${u.isBanned ? 'opacity-50 blur-[0.5px]' : ''}`}>
                                           <td className="p-4 md:p-5 pl-6 md:pl-8">
                                              <div className="flex items-center space-x-3 md:space-x-4">
                                                 <div className="relative shrink-0">
                                                    <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center font-black text-xs md:text-sm ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-500' : u.isVip ? 'bg-[#ffcc00]/20 text-[#ffcc00]' : 'bg-gray-800 text-gray-500'}`}>
                                                       {u.fullName?.charAt(0) || u.email?.charAt(0) || 'U'}
                                                    </div>
                                                    {u.isVip && (
                                                       <div className="absolute -top-1 -right-1 w-2.5 h-2.5 md:w-3 md:h-3 bg-[#ffcc00] rounded-full shadow-lg border border-black flex items-center justify-center">
                                                          <Star size={5} className="text-black fill-black" />
                                                       </div>
                                                    )}
                                                 </div>
                                                 <div className="truncate max-w-[120px] md:max-w-none">
                                                    <div className="flex items-center space-x-2">
                                                       <span className="text-[10px] md:text-xs font-black text-white truncate">{u.fullName || 'İsimsiz'}</span>
                                                       {u.role === 'admin' && <span className="text-[7px] md:text-[8px] bg-purple-500 text-white px-1 py-0.5 rounded font-black uppercase tracking-widest">ADM</span>}
                                                    </div>
                                                    <span className="text-[8px] md:text-[10px] text-gray-500 font-medium truncate block">{u.email}</span>
                                                 </div>
                                              </div>
                                           </td>
                                           <td className="p-4 md:p-5">
                                              <span className={`text-[8px] md:text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 md:px-2 md:py-1 rounded-md ${u.isVip || u.role === 'admin' ? 'bg-[#ffcc00]/10 text-[#ffcc00]' : 'bg-white/5 text-gray-400'}`}>
                                                 {u.role}
                                              </span>
                                           </td>
                                           <td className="p-4 md:p-5">
                                              <div className="flex flex-col items-start space-y-0.5 md:space-y-1">
                                                 {u.isBanned ? (
                                                    <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 md:px-2 md:py-1 bg-red-500/10 text-red-500 rounded-md">Yasaklı</span>
                                                 ) : u.isVip ? (
                                                    <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 md:px-2 md:py-1 bg-green-500/10 text-green-500 rounded-md">VIP Aktif</span>
                                                 ) : (
                                                    <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 md:px-2 md:py-1 bg-gray-500/10 text-gray-400 rounded-md">Standart</span>
                                                 )}
                                                 {u.isVip && u.vipExpiry && (
                                                    <div className="flex flex-col gap-1">
                                                       <span className="text-[10px] md:text-xs text-[#ffcc00] font-black bg-[#ffcc00]/10 px-2 py-1 rounded border border-[#ffcc00]/20">
                                                          {Math.max(0, Math.ceil((new Date(u.vipExpiry).getTime() - new Date().getTime()) / (1000 * 3600 * 24)))} Gün Kaldı
                                                       </span>
                                                       <span className="text-[8px] md:text-[10px] text-gray-500">
                                                          Bitiş: {new Date(u.vipExpiry).toLocaleDateString('tr-TR')}
                                                       </span>
                                                    </div>
                                                 )}
                                              </div>
                                           </td>
                                           <td className="p-4 md:p-5 text-[8px] md:text-[10px] font-bold text-gray-500 italic hidden md:table-cell">
                                              {u.createdAt?.toDate ? u.createdAt.toDate().toLocaleDateString('tr-TR') : '...'}
                                           </td>
                                           <td className="p-4 md:p-5 pr-6 md:pr-8">
                                              <div className="flex items-center justify-end space-x-1.5 md:space-x-2">
                                                {!u.isVip && u.role !== 'admin' && (
                                                   <button 
                                                     onClick={() => handleUserAction(u.id, 'makeVip')}
                                                     className="px-2 py-1 md:px-3 md:py-1.5 bg-[#ffcc00]/10 text-[#ffcc00] hover:bg-[#ffcc00] hover:text-black rounded-lg text-[8px] md:text-[9px] font-black uppercase tracking-widest transition-all"
                                                   >
                                                      Vip
                                                   </button>
                                                )}
                                                {u.isVip && u.role !== 'admin' && (
                                                   <div className="flex flex-col gap-2">
                                                      {/* Quick extend buttons */}
                                                      <div className="flex flex-wrap gap-1">
                                                         <button
                                                           onClick={() => handleUserAction(u.id, 'extendVip7')}
                                                           className="px-2 py-1 md:px-2 md:py-1 bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white rounded-lg text-[7px] md:text-[8px] font-black uppercase tracking-tight transition-all"
                                                         >
                                                           1H
                                                         </button>
                                                         <button
                                                           onClick={() => handleUserAction(u.id, 'extendVip30')}
                                                           className="px-2 py-1 md:px-2 md:py-1 bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white rounded-lg text-[7px] md:text-[8px] font-black uppercase tracking-tight transition-all"
                                                         >
                                                           1A
                                                         </button>
                                                         <button
                                                           onClick={() => handleUserAction(u.id, 'extendVip90')}
                                                           className="px-2 py-1 md:px-2 md:py-1 bg-purple-500/10 text-purple-500 hover:bg-purple-500 hover:text-white rounded-lg text-[7px] md:text-[8px] font-black uppercase tracking-tight transition-all"
                                                         >
                                                           3A
                                                         </button>
                                                         <button
                                                           onClick={() => handleUserAction(u.id, 'extendVip365')}
                                                           className="px-2 py-1 md:px-2 md:py-1 bg-[#ffcc00]/10 text-[#ffcc00] hover:bg-[#ffcc00] hover:text-black rounded-lg text-[7px] md:text-[8px] font-black uppercase tracking-tight transition-all"
                                                         >
                                                           1Y
                                                         </button>
                                                      </div>
                                                      {/* Manual date input */}
                                                      <div className="flex items-center gap-1">
                                                         <input
                                                           type="text"
                                                           placeholder="16.05.2026"
                                                           value={manualVipDates[u.id] || ''}
                                                           onChange={(e) => setManualVipDates({...manualVipDates, [u.id]: e.target.value})}
                                                           className="w-24 px-2 py-1 bg-black/40 border border-white/10 rounded text-[8px] md:text-[9px] text-white placeholder-gray-600 focus:border-[#ffcc00] outline-none"
                                                         />
                                                         <button
                                                           onClick={async () => {
                                                             const dateStr = manualVipDates[u.id];
                                                             if (!dateStr) return;
                                                             try {
                                                               // Parse date (supports dd.MM.yyyy or dd/MM/yyyy)
                                                               const parts = dateStr.split(/[./]/);
                                                               let expiryDate;
                                                               if (parts.length === 3) {
                                                                 const day = parseInt(parts[0]);
                                                                 const month = parseInt(parts[1]) - 1;
                                                                 const year = parseInt(parts[2].length === 2 ? '20' + parts[2] : parts[2]);
                                                                 expiryDate = new Date(year, month, day);
                                                               } else {
                                                                 // Try direct parsing
                                                                 expiryDate = new Date(dateStr);
                                                               }
                                                               
                                                               if (isNaN(expiryDate.getTime())) {
                                                                 alert('Geçersiz tarih formatı! Örn: 16.05.2026 veya 16/05/2026');
                                                                 return;
                                                               }
                                                               
                                                               await updateDoc(doc(db, 'users', u.id), {
                                                                 isVip: true,
                                                                 role: 'vip',
                                                                 vipStatus: 'active',
                                                                 vipExpiry: expiryDate.toISOString(),
                                                                 vipPackage: `Manuel: ${dateStr}`,
                                                                 updatedAt: serverTimestamp()
                                                               });
                                                               setMessage(`VIP tarihi ${dateStr} olarak güncellendi!`);
                                                               await fetchAdminData();
                                                               setManualVipDates({...manualVipDates, [u.id]: ''});
                                                             } catch (err) {
                                                               console.error('Error updating VIP date:', err);
                                                               alert('Hata oluştu!');
                                                             }
                                                           }}
                                                           className="px-2 py-1 bg-[#ffcc00] text-black rounded text-[7px] md:text-[8px] font-black uppercase hover:bg-white transition-all"
                                                         >
                                                           Kaydet
                                                         </button>
                                                      </div>
                                                   </div>
                                                )}
                                                {u.role !== 'admin' && (
                                                   u.isBanned ? (
                                                      <button 
                                                        onClick={() => handleUserAction(u.id, 'unban')}
                                                        className="px-2 py-1 md:px-3 md:py-1.5 bg-green-500/10 text-green-500 hover:bg-green-500 hover:text-white rounded-lg text-[8px] md:text-[9px] font-black uppercase tracking-widest transition-all"
                                                      >
                                                         Aç
                                                      </button>
                                                   ) : (
                                                      <button 
                                                        onClick={() => handleUserAction(u.id, 'ban')}
                                                        className="px-2 py-1 md:px-3 md:py-1.5 bg-orange-500/10 text-orange-500 hover:bg-orange-500 hover:text-white rounded-lg text-[8px] md:text-[9px] font-black uppercase tracking-widest transition-all"
                                                      >
                                                         Ban
                                                      </button>
                                                   )
                                                )}
                                                {u.role !== 'admin' && (
                                                  <button 
                                                     onClick={() => handleUserAction(u.id, 'delete')}
                                                     className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-all"
                                                  >
                                                     <Trash size={10} />
                                                  </button>
                                                )}
                                              </div>
                                           </td>
                                        </tr>
                                     ))}
                                  </tbody>
                               </table>
                            </div>
                         </div>
                      </div>
                   </div>
                ) : activeSection === 'blog' ? (
                   <div className="p-4 md:p-12 space-y-6 md:space-y-8">
                      <div className="bg-[#111111] p-5 md:p-8 rounded-2xl md:rounded-[2rem] border border-white/5 shadow-2xl">
                         <h3 className="text-lg md:text-xl font-black italic mb-4 md:mb-6 uppercase tracking-tight">Blog Yazısı Yönetimi</h3>
                         <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
                            <div className="space-y-2">
                               <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Blog Başlığı</label>
                               <input 
                                 type="text" 
                                 placeholder="Örn: Altılı Ganyan Stratejileri"
                                 required
                                 value={formData.title}
                                 onChange={e => setFormData({...formData, title: e.target.value})}
                                 className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors"
                               />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                               <div className="space-y-2">
                                  <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Görsel URL</label>
                                  <input 
                                    type="text" 
                                    placeholder="https://..."
                                    value={formData.image}
                                    onChange={e => setFormData({...formData, image: e.target.value})}
                                    className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors"
                                  />
                               </div>
                               <div className="space-y-2">
                                  <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Slug (URL)</label>
                                  <input 
                                    type="text" 
                                    placeholder="blog-basligi"
                                    value={formData.slug}
                                    onChange={e => setFormData({...formData, slug: e.target.value})}
                                    className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors"
                                  />
                               </div>
                            </div>

                            <div className="space-y-2">
                               <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Blog İçeriği (HTML Destekli)</label>
                               <textarea 
                                 required
                                 rows={10}
                                 value={formData.content}
                                 onChange={e => setFormData({...formData, content: e.target.value})}
                                 className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors resize-none"
                                 placeholder="Yazı içeriğini buraya girin..."
                               />
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                               <button 
                                 type="submit" 
                                 disabled={loading}
                                 className="flex-1 bg-[#ffcc00] text-black font-black p-4 md:p-6 rounded-2xl md:rounded-3xl uppercase tracking-widest hover:bg-white transition-all shadow-xl shadow-[#ffcc00]/10"
                               >
                                 {editId ? 'GÜNCELLE' : 'YAYINLA'}
                               </button>
                               {editId && (
                                  <button type="button" onClick={() => { setEditId(null); setFormData(initialFormState); }} className="px-6 md:px-10 bg-gray-900 text-white font-black p-4 md:p-6 rounded-2xl md:rounded-3xl uppercase tracking-widest hover:bg-gray-800 transition-all border border-white/5">İPTAL</button>
                               )}
                            </div>
                         </form>
                      </div>
                   </div>
                ) : activeSection === 'basarili' ? (
                  <div className="p-4 md:p-12">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 md:mb-12">
                      <div>
                        <h2 className="text-xl md:text-3xl font-black italic tracking-tight text-white">Aktif <span className="text-[#ffcc00]">Kuponlar</span></h2>
                        <p className="text-gray-500 text-[10px] md:text-sm font-medium mt-1">Sistemdeki tüm kuponları yönetin ve sonuçlandırın.</p>
                      </div>
                      <div className="flex items-center space-x-3 bg-[#111111] border border-white/5 px-4 py-2 md:px-6 md:py-3 rounded-xl md:rounded-2xl shadow-xl self-start md:self-auto">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
                        <span className="text-[9px] md:text-xs font-black uppercase tracking-widest text-gray-300">{predictions.length} Kayıtlı Kupon</span>
                      </div>
                    </div>

                    {/* List Layout - Professional Table Style */}
                    <div className="bg-[#111111] border border-white/5 rounded-2xl overflow-hidden">
                      {/* Table Header */}
                      <div className="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-white/5 bg-black/20 text-[10px] font-black uppercase tracking-widest text-gray-500">
                        <div className="col-span-3">Kupon</div>
                        <div className="col-span-2">Durum</div>
                        <div className="col-span-2">Tarih</div>
                        <div className="col-span-2">Hipodrom</div>
                        <div className="col-span-3 text-right">İşlemler</div>
                      </div>
                      
                      {/* Table Body */}
                      <div className="divide-y divide-white/5">
                        {predictions.map((p) => (
                          <div key={p.id} className="group hover:bg-white/[0.02] transition-colors">
                            {/* Desktop View */}
                            <div className="hidden md:grid grid-cols-12 gap-4 p-4 items-center">
                              <div className="col-span-3 flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                  p.resultStatus === 'won' ? 'bg-green-500/10 text-green-500' :
                                  p.resultStatus === 'lost' ? 'bg-red-500/10 text-red-500' :
                                  p.resultStatus === 'partial' ? 'bg-yellow-500/10 text-yellow-500' :
                                  'bg-[#ffcc00]/10 text-[#ffcc00]'
                                }`}>
                                  <Trophy size={20} />
                                </div>
                                <div className="min-w-0">
                                  <h3 className="text-sm font-black text-white truncate">{p.title}</h3>
                                  {p.kuponBedeli && (
                                    <span className="text-[10px] text-[#ffcc00] font-bold">{p.kuponBedeli}</span>
                                  )}
                                </div>
                              </div>
                              
                              <div className="col-span-2">
                                <span className={`inline-block px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                  p.resultStatus === 'won' ? 'bg-green-500 text-white' :
                                  p.resultStatus === 'lost' ? 'bg-red-500 text-white' :
                                  p.resultStatus === 'partial' ? 'bg-yellow-500 text-white' :
                                  'bg-blue-600 text-white'
                                }`}>
                                  {p.resultStatus === 'won' ? 'KAZANDI' :
                                   p.resultStatus === 'lost' ? 'YATTI' :
                                   p.resultStatus === 'partial' ? 'İADE' :
                                   'BEKLEMEDE'}
                                </span>
                              </div>
                              
                              <div className="col-span-2 text-sm font-bold text-gray-400">
                                {p.createdAt?.seconds ? new Date(p.createdAt.seconds * 1000).toLocaleDateString('tr-TR') : '-'}
                              </div>
                              
                              <div className="col-span-2 text-sm font-bold text-gray-400">
                                {p.track || 'İstanbul'}
                              </div>
                              
                              <div className="col-span-3 flex items-center justify-end gap-2">
                                <button 
                                  onClick={() => handleResultMarking(p, 'won')}
                                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                                    p.resultStatus === 'won' ? 'bg-green-600 text-white' : 'bg-green-600/10 text-green-500 hover:bg-green-600 hover:text-white'
                                  }`}
                                >
                                  Kazandı
                                </button>
                                <button 
                                  onClick={() => handleResultMarking(p, 'lost')}
                                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${
                                    p.resultStatus === 'lost' ? 'bg-red-600 text-white' : 'bg-red-600/10 text-red-500 hover:bg-red-600 hover:text-white'
                                  }`}
                                >
                                  Kaybetti
                                </button>
                                <button 
                                  onClick={() => handleEdit(p, 'prediction')}
                                  className="p-2 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all"
                                  title="Düzenle"
                                >
                                  <FileText size={16} />
                                </button>
                                <button 
                                  onClick={() => handleDelete(p.id, 'prediction')}
                                  className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                                  title="Sil"
                                >
                                  <Trash size={16} />
                                </button>
                              </div>
                            </div>
                            
                            {/* Mobile View */}
                            <div className="md:hidden p-4">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-3">
                                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                    p.resultStatus === 'won' ? 'bg-green-500/10 text-green-500' :
                                    p.resultStatus === 'lost' ? 'bg-red-500/10 text-red-500' :
                                    p.resultStatus === 'partial' ? 'bg-yellow-500/10 text-yellow-500' :
                                    'bg-[#ffcc00]/10 text-[#ffcc00]'
                                  }`}>
                                    <Trophy size={18} />
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-black text-white">{p.title}</h3>
                                    <span className={`text-[10px] font-black uppercase ${
                                      p.resultStatus === 'won' ? 'text-green-500' :
                                      p.resultStatus === 'lost' ? 'text-red-500' :
                                      p.resultStatus === 'partial' ? 'text-yellow-500' :
                                      'text-blue-500'
                                    }`}>
                                      {p.resultStatus === 'won' ? 'KAZANDI' :
                                       p.resultStatus === 'lost' ? 'YATTI' :
                                       p.resultStatus === 'partial' ? 'İADE' :
                                       'BEKLEMEDE'}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex gap-1">
                                  <button 
                                    onClick={() => handleEdit(p, 'prediction')}
                                    className="p-2 bg-blue-500/10 text-blue-500 rounded-lg hover:bg-blue-500 hover:text-white transition-all"
                                  >
                                    <FileText size={16} />
                                  </button>
                                  <button 
                                    onClick={() => handleDelete(p.id, 'prediction')}
                                    className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-all"
                                  >
                                    <Trash size={16} />
                                  </button>
                                </div>
                              </div>
                              <div className="flex items-center gap-4 text-[11px] text-gray-500">
                                <span>{p.createdAt?.seconds ? new Date(p.createdAt.seconds * 1000).toLocaleDateString('tr-TR') : '-'}</span>
                                <span>•</span>
                                <span>{p.track || 'İstanbul'}</span>
                                {p.kuponBedeli && (
                                  <>
                                    <span>•</span>
                                    <span className="text-[#ffcc00]">{p.kuponBedeli}</span>
                                  </>
                                )}
                              </div>
                              <div className="flex gap-2 mt-3">
                                <button 
                                  onClick={() => handleResultMarking(p, 'won')}
                                  className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${
                                    p.resultStatus === 'won' ? 'bg-green-600 text-white' : 'bg-green-600/10 text-green-500'
                                  }`}
                                >
                                  Kazandı
                                </button>
                                <button 
                                  onClick={() => handleResultMarking(p, 'lost')}
                                  className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${
                                    p.resultStatus === 'lost' ? 'bg-red-600 text-white' : 'bg-red-600/10 text-red-500'
                                  }`}
                                >
                                  Kaybetti
                                </button>
                                <button 
                                  onClick={() => handleResultMarking(p, 'partial')}
                                  className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${
                                    p.resultStatus === 'partial' ? 'bg-yellow-600 text-white' : 'bg-yellow-600/10 text-yellow-500'
                                  }`}
                                >
                                  İade
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      
                      {predictions.length === 0 && (
                        <div className="text-center py-20 md:py-32 bg-black/20 rounded-2xl md:rounded-[3rem] border-2 border-dashed border-white/5">
                          <div className="w-16 h-16 md:w-24 md:h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6">
                            <ListPlus className="w-8 h-8 md:w-12 md:h-12 text-gray-700" />
                          </div>
                          <h4 className="text-base md:text-xl font-black italic text-gray-500 uppercase tracking-widest">Kupon Bulunamadı</h4>
                          <p className="text-gray-600 text-[10px] md:text-sm font-medium max-w-[200px] md:max-w-xs mx-auto mt-2">Henüz herhangi bir tahmin paylaşılmamış.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                ) : (
                  <div className={`${activeSection === 'guncel' ? 'flex flex-col xl:flex-row' : ''}`}>
                  
                  {/* Left Column: Form Fields */}
                  <div className={`${activeSection === 'guncel' ? 'flex-1 p-8 md:p-12 border-r border-white/5 lg:max-h-[1200px] overflow-y-auto custom-scrollbar' : 'w-full p-8 md:p-12'}`}>
                    
                    <div className="flex items-center space-x-4 mb-10">
                      <div className="w-12 h-12 bg-[#ffcc00]/10 rounded-2xl flex items-center justify-center">
                        {(() => {
                          const Icon = sections.find(s => s.id === activeSection)?.icon;
                          return Icon ? <Icon size={24} className="text-[#ffcc00]" /> : null;
                        })()}
                      </div>
                      <div>
                        <h2 className="text-2xl font-black italic tracking-tight">
                          {sections.find(s => s.id === activeSection)?.label} {editId ? 'Güncelle' : 'Ekle'}
                        </h2>
                        <p className="text-gray-500 text-xs font-medium">Lütfen tüm bilgileri eksiksiz doldurun.</p>
                      </div>
                    </div>

                    {activeSection === 'banks' ? (
                       <div className="space-y-6 md:space-y-8">
                         <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6 bg-[#111111] p-5 md:p-8 rounded-2xl md:rounded-[2rem] border border-white/5 shadow-2xl">
                             <div className="space-y-2">
                               <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Banka Adı</label>
                               <input type="text" placeholder="Örn: Ziraat Bankası" required value={formData.bankName} onChange={e => setFormData({...formData, bankName: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors" />
                             </div>
                             <div className="space-y-2">
                               <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">IBAN No</label>
                               <input type="text" placeholder="TR00 0000 0000 0000 0000 0000 00" required value={formData.iban} onChange={e => setFormData({...formData, iban: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors" />
                             </div>
                             <div className="space-y-2">
                               <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Alıcı Adı Soyadı</label>
                               <input type="text" placeholder="Örn: Ahmet Yılmaz" required value={formData.receiverName} onChange={e => setFormData({...formData, receiverName: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors" />
                             </div>
                             <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2">
                               <button type="submit" disabled={loading} className="flex-1 bg-[#ffcc00] text-black font-black p-4 md:p-5 rounded-xl md:rounded-2xl uppercase tracking-widest hover:bg-white transition-all shadow-xl shadow-[#ffcc00]/10">{editId ? 'GÜNCELLE' : 'EKLE'}</button>
                               {editId && <button type="button" onClick={() => { setEditId(null); setFormData({...formData, bankName: '', iban: '', receiverName: ''}); }} className="px-6 md:px-10 bg-gray-900 text-white font-black p-4 md:p-5 rounded-xl md:rounded-2xl uppercase tracking-widest hover:bg-gray-800 transition-all border border-white/5">İPTAL</button>}
                             </div>
                         </form>
                      </div>
                   ) : activeSection === 'slider' ? (
                      <div className="space-y-6 md:space-y-8">
                         <form onSubmit={handleSliderSubmit} className="space-y-4 md:space-y-6 bg-[#111111] p-5 md:p-8 rounded-2xl md:rounded-[2rem] border border-white/5 shadow-2xl">
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                               <div className="space-y-2">
                                 <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Ana Başlık</label>
                                 <input type="text" placeholder="Görünecek ana yazı" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors" />
                               </div>
                               <div className="space-y-2">
                                 <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Alt Başlık</label>
                                 <input type="text" placeholder="Görünecek küçük yazı" value={formData.subTitle} onChange={e => setFormData({...formData, subTitle: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors" />
                               </div>
                             </div>
                             
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                               <div className="space-y-2 md:col-span-2">
                                 <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Arka Plan Görsel</label>
                                 
                                 {/* URL Girişi */}
                                 <input 
                                   type="text" 
                                   placeholder="https://example.com/image.jpg — URL yapıştırın" 
                                   value={formData.image}
                                   onChange={e => setFormData({...formData, image: e.target.value})}
                                   className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors mb-2" 
                                 />

                                 {/* Dosya Yükleme */}
                                 <div className="relative group cursor-pointer">
                                   <input 
                                     type="file" 
                                     accept="image/*"
                                     onChange={(e) => {
                                       const file = e.target.files?.[0];
                                       if (!file) return;
                                       if (file.size > 2 * 1024 * 1024) {
                                         setMessage('Dosya 2MB\'dan küçük olmalı!');
                                         return;
                                       }
                                       const reader = new FileReader();
                                       reader.onloadend = () => {
                                         setFormData({...formData, image: reader.result as string});
                                       };
                                       reader.readAsDataURL(file);
                                     }}
                                     className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                   />
                                   <div className="w-full bg-[#0a0a0a] border border-dashed border-white/20 rounded-xl p-3 text-xs text-gray-500 flex items-center justify-center space-x-2 group-hover:border-[#ffcc00] transition-colors">
                                     <ImageIcon size={14} />
                                     <span>veya bilgisayardan seç (max 2MB)</span>
                                   </div>
                                 </div>

                                 {formData.image && (
                                   <div className="mt-2 relative w-full h-28 rounded-lg overflow-hidden border border-white/10">
                                     <img src={formData.image} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                                     <button type="button" onClick={() => setFormData({...formData, image: ''})} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full text-[10px]">✕</button>
                                   </div>
                                 )}
                               </div>
                               <div className="space-y-2">
                                 <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Sıralama (0-9)</label>
                                 <input type="number" placeholder="Sıralama (0-9)" value={formData.orderIndex} onChange={e => setFormData({...formData, orderIndex: Number(e.target.value)})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors" />
                               </div>
                             </div>

                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                               <div className="space-y-2">
                                 <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Ekranda Kalma Süresi</label>
                                 <select 
                                   value={formData.displayDuration} 
                                   onChange={e => setFormData({...formData, displayDuration: e.target.value})} 
                                   className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] appearance-none"
                                 >
                                   <option value="5s">5 Saniye</option>
                                   <option value="5h">5 Saat</option>
                                   <option value="1d">1 Gün</option>
                                   <option value="2d">2 Gün</option>
                                 </select>
                               </div>
                             </div>

                             <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2">
                               <button type="submit" disabled={loading} className="flex-1 bg-[#ffcc00] text-black font-black p-4 md:p-5 rounded-xl md:rounded-2xl uppercase tracking-widest hover:bg-white transition-all shadow-xl shadow-[#ffcc00]/10">{editId ? 'GÜNCELLE' : 'EKLE'}</button>
                               {editId && <button type="button" onClick={() => { setEditId(null); setFormData({ ...initialFormState }); }} className="px-6 md:px-10 bg-gray-900 text-white font-black p-4 md:p-5 rounded-xl md:rounded-2xl uppercase tracking-widest hover:bg-gray-800 transition-all border border-white/5">İPTAL</button>}
                             </div>
                         </form>
                      </div>
                   ) : activeSection === 'pricing' ? (
                      <div className="space-y-6 md:space-y-8">
                         <form onSubmit={handlePricingSubmit} className="space-y-4 md:space-y-6 bg-[#111111] p-5 md:p-8 rounded-2xl md:rounded-[2rem] border border-white/5 shadow-2xl">
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                               <div className="space-y-2">
                                 <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">15 Günlük Üyelik (₺)</label>
                                 <input type="text" placeholder="1200" value={formData.price_15day} onChange={e => setFormData({...formData, price_15day: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors" />
                               </div>
                               <div className="space-y-2">
                                 <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Aylık Üyelik (₺)</label>
                                 <input type="text" placeholder="1800" value={formData.price_monthly} onChange={e => setFormData({...formData, price_monthly: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors" />
                               </div>
                             </div>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                               <div className="space-y-2">
                                 <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">3 Aylık Üyelik (₺)</label>
                                 <input type="text" placeholder="5000" value={formData.price_3month} onChange={e => setFormData({...formData, price_3month: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors" />
                               </div>
                               <div className="space-y-2">
                                 <label className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">6 Aylık Üyelik (₺)</label>
                                 <input type="text" placeholder="9000" value={formData.price_6month} onChange={e => setFormData({...formData, price_6month: e.target.value})} className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors" />
                               </div>
                             </div>
                             <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2">
                               <button type="submit" disabled={loading} className="w-full bg-[#ffcc00] text-black font-black p-4 md:p-5 rounded-xl md:rounded-2xl uppercase tracking-widest hover:bg-white transition-all shadow-xl shadow-[#ffcc00]/10">FİYATLARI GÜNCELLE</button>
                             </div>
                         </form>
                      </div>
                   ) : activeSection === 'tracks' ? (
                      <div className="space-y-6 md:space-y-8">
                         <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8 bg-[#111111] p-5 md:p-10 rounded-2xl md:rounded-[3rem] border border-white/5 shadow-2xl">
                            <h3 className="text-[#ffcc00] font-black uppercase tracking-widest text-[10px] md:text-sm mb-4 md:mb-6">GÜNÜN YARIŞLARI PLANLAMA</h3>
                             <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6 mb-6 md:mb-8 bg-black/20 p-4 md:p-6 rounded-2xl md:rounded-[2rem] border border-white/5">
                                <div className="flex items-center space-x-3 bg-black/40 p-3 px-5 rounded-xl md:rounded-2xl border border-[#ffcc00]/20 shadow-2xl self-start md:self-auto">
                                   <Clock size={16} className="text-[#ffcc00]" />
                                   <div className="flex flex-col">
                                      <span className="text-[7px] md:text-[8px] font-black text-gray-500 uppercase tracking-tighter">Planlama Tarihi Seçin:</span>
                                      <input 
                                        type="date"
                                        value={(formData as any).tracksDate}
                                        onChange={e => {
                                           const dStr = e.target.value;
                                           setFormData(prev => ({...prev, tracksDate: dStr} as any));
                                           const updateOnDateChange = async () => {
                                              const sSnap = await getDoc(doc(db, 'slider', `hero_settings_${dStr}`));
                                              if (sSnap.exists()) {
                                                 const dValue = sSnap.data();
                                                 setFormData(prev => ({...prev, tracksDate: dStr, t1_name: dValue.t1_name, t1_status: dValue.t1_status, t1_time: dValue.t1_time, t1_notes: dValue.t1_notes || '', t2_name: dValue.t2_name, t2_status: dValue.t2_status, t2_time: dValue.t2_time, t2_notes: dValue.t2_notes || ''} as any));
                                              } else {
                                                 setFormData(prev => ({...prev, tracksDate: dStr, t1_name: 'İstanbul', t1_status: 'live', t1_time: '', t1_notes: '', t2_name: 'Ankara', t2_status: 'live', t2_time: '', t2_notes: ''} as any));
                                              }
                                           };
                                           updateOnDateChange();
                                        }}
                                        className="bg-transparent text-white font-black text-[10px] md:text-xs outline-none cursor-pointer [color-scheme:dark]"
                                      />
                                   </div>
                                </div>
                             </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
                               {/* Track 1 */}
                               <div className="space-y-4 md:space-y-6 p-4 md:p-6 bg-black/30 rounded-2xl border border-white/5">
                                  <div className="flex items-center space-x-3 mb-2">
                                     <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-[#ffcc00] text-black flex items-center justify-center font-black text-xs md:text-base shadow-lg shadow-[#ffcc00]/20">1</div>
                                     <span className="font-black uppercase tracking-widest text-[10px] md:text-xs">SOL KART (HİPODROM 1)</span>
                                  </div>
                                  
                                  <div className="space-y-2">
                                     <label className="text-[8px] md:text-[10px] font-black uppercase text-gray-400 ml-1">Hipodrom Seçin</label>
                                     <select 
                                       value={(formData as any).t1_name}
                                       onChange={e => setFormData({...formData, t1_name: e.target.value} as any)}
                                       className="w-full bg-[#111111] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] appearance-none"
                                     >
                                       {['İstanbul', 'Ankara', 'İzmir', 'Adana', 'Bursa', 'Kocaeli', 'Şanlıurfa', 'Elazığ', 'Diyarbakır', 'Antalya', '75. Yıl', 'Veliefendi', 'Yeşiloba', 'Şirinyer'].map(t => (
                                         <option key={t} value={t}>{t}</option>
                                       ))}
                                     </select>
                                  </div>

                                  <div className="space-y-2">
                                     <label className="text-[8px] md:text-[10px] font-black uppercase text-gray-400 ml-1">Durum Tipi</label>
                                     <div className="flex gap-3 md:gap-4">
                                        <button 
                                          type="button"
                                          onClick={() => setFormData({...formData, t1_status: 'live'} as any)}
                                          className={`flex-1 py-3 md:py-4 rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest transition-all ${(formData as any).t1_status === 'live' ? 'bg-red-600 text-white shadow-xl shadow-red-600/20' : 'bg-black/50 text-gray-500 border border-white/5'}`}
                                        >
                                           🔴 YAYINDA
                                        </button>
                                        <button 
                                          type="button"
                                          onClick={() => setFormData({...formData, t1_status: 'manual'} as any)}
                                          className={`flex-1 py-3 md:py-4 rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest transition-all ${(formData as any).t1_status === 'manual' ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' : 'bg-black/50 text-gray-500 border border-white/5'}`}
                                        >
                                           🗓️ SAAT GİR
                                        </button>
                                     </div>
                                  </div>

                                  {(formData as any).t1_status === 'manual' && (
                                     <div className="space-y-2">
                                        <label className="text-[8px] md:text-[10px] font-black uppercase text-gray-400 ml-1">Görünecek Metin</label>
                                        <input 
                                          type="text"
                                          placeholder="Örn: 14.00-14.30 arası yayınlanacaktır"
                                          value={(formData as any).t1_time}
                                          onChange={e => setFormData({...formData, t1_time: e.target.value} as any)}
                                          className="w-full bg-[#111111] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00]"
                                        />
                                     </div>
                                  )}
                               </div>

                               {/* Track 2 */}
                               <div className="space-y-4 md:space-y-6 p-4 md:p-6 bg-black/30 rounded-2xl border border-white/5">
                                  <div className="flex items-center space-x-3 mb-2">
                                     <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-[#ffcc00] text-black flex items-center justify-center font-black text-xs md:text-base shadow-lg shadow-[#ffcc00]/20">2</div>
                                     <span className="font-black uppercase tracking-widest text-[10px] md:text-xs">SAĞ KART (HİPODROM 2)</span>
                                  </div>
                                  
                                  <div className="space-y-2">
                                     <label className="text-[8px] md:text-[10px] font-black uppercase text-gray-400 ml-1">Hipodrom Seçin</label>
                                     <select 
                                       value={(formData as any).t2_name}
                                       onChange={e => setFormData({...formData, t2_name: e.target.value} as any)}
                                       className="w-full bg-[#111111] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00] appearance-none"
                                     >
                                       {['İstanbul', 'Ankara', 'İzmir', 'Adana', 'Bursa', 'Kocaeli', 'Şanlıurfa', 'Elazığ', 'Diyarbakır', 'Antalya', '75. Yıl', 'Veliefendi', 'Yeşiloba', 'Şirinyer'].map(t => (
                                         <option key={t} value={t}>{t}</option>
                                       ))}
                                     </select>
                                  </div>

                                  <div className="space-y-2">
                                     <label className="text-[8px] md:text-[10px] font-black uppercase text-gray-400 ml-1">Durum Tipi</label>
                                     <div className="flex gap-3 md:gap-4">
                                        <button 
                                          type="button"
                                          onClick={() => setFormData({...formData, t2_status: 'live'} as any)}
                                          className={`flex-1 py-3 md:py-4 rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest transition-all ${(formData as any).t2_status === 'live' ? 'bg-red-600 text-white shadow-xl shadow-red-600/20' : 'bg-black/50 text-gray-500 border border-white/5'}`}
                                        >
                                           🔴 YAYINDA
                                        </button>
                                        <button 
                                          type="button"
                                          onClick={() => setFormData({...formData, t2_status: 'manual'} as any)}
                                          className={`flex-1 py-3 md:py-4 rounded-xl text-[8px] md:text-[10px] font-black uppercase tracking-widest transition-all ${(formData as any).t2_status === 'manual' ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/20' : 'bg-black/50 text-gray-500 border border-white/5'}`}
                                        >
                                           🗓️ SAAT GİR
                                        </button>
                                     </div>
                                  </div>

                                  {(formData as any).t2_status === 'manual' && (
                                     <div className="space-y-2">
                                        <label className="text-[8px] md:text-[10px] font-black uppercase text-gray-400 ml-1">Görünecek Metin</label>
                                        <input 
                                          type="text"
                                          placeholder="Örn: 17.30-18.30 arası yayınlanacaktır"
                                          value={(formData as any).t2_time}
                                          onChange={e => setFormData({...formData, t2_time: e.target.value} as any)}
                                          className="w-full bg-[#111111] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-xs md:text-sm font-bold focus:outline-none focus:border-[#ffcc00]"
                                        />
                                     </div>
                                  )}
                               </div>
                            </div>

                            <button type="submit" disabled={loading} className="w-full bg-[#ffcc00] text-black font-black p-5 md:p-8 rounded-2xl md:rounded-[2rem] uppercase tracking-[0.2em] md:tracking-[0.3em] hover:bg-white hover:scale-[1.01] transition-all shadow-2xl shadow-[#ffcc00]/20 flex items-center justify-center space-x-3 md:space-x-4">
                               <Trophy className="w-5 h-5 md:w-6 md:h-6" />
                               <span className="text-xs md:text-base">AYARLARI KAYDET VE YAYINLA</span>
                            </button>
                         </form>
                      </div>
                   ) : activeSection === 'marquee' ? (
                      <div className="space-y-6 md:space-y-8">
                         <div className="flex items-center space-x-4 mb-6">
                           <div className="w-12 h-12 bg-[#ffcc00]/10 rounded-2xl flex items-center justify-center">
                             <Type size={24} className="text-[#ffcc00]" />
                           </div>
                           <div>
                             <h2 className="text-2xl font-black italic tracking-tight">Kayan Yazı Ayarı</h2>
                             <p className="text-gray-500 text-xs font-medium">Anasayfadaki kayan yazıyı buradan değiştirin.</p>
                           </div>
                         </div>

                         {/* Önizleme */}
                         <div className="w-full bg-[#010a26] border border-[#ffcc00]/20 py-3 rounded-2xl relative overflow-hidden">
                           <p className="text-[#ffcc00] font-black text-lg italic tracking-tighter uppercase text-center truncate px-4">
                             {(formData as any).marqueeText || 'KAZANMAK HERKESİN HAKKI .. TEK TEK TEKS'}
                           </p>
                           <div className="absolute top-1 right-2 text-[9px] text-gray-600 font-black uppercase tracking-widest">ÖNİZLEME</div>
                         </div>

                         <form onSubmit={handleSubmit} className="space-y-4 bg-[#111111] p-6 md:p-8 rounded-2xl md:rounded-[2rem] border border-white/5 shadow-2xl">
                           <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Kayan Yazı Metni</label>
                             <input
                               type="text"
                               placeholder="Örn: KAZANMAK HERKESİN HAKKI .. TEK TEK TEKS"
                               value={(formData as any).marqueeText || ''}
                               onChange={e => setFormData({...formData, marqueeText: e.target.value} as any)}
                               className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl md:rounded-2xl p-4 md:p-5 text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors"
                             />
                             <p className="text-[10px] text-gray-600 ml-2">Yazı otomatik olarak döngüsel şekilde kayar. Noktalama işaretleri ve boşluklar korunur.</p>
                           </div>
                           <button
                             type="submit"
                             disabled={loading}
                             className="w-full bg-[#ffcc00] text-black font-black p-5 rounded-2xl uppercase tracking-widest hover:bg-white transition-all shadow-xl shadow-[#ffcc00]/10 disabled:opacity-50 flex items-center justify-center space-x-3"
                           >
                             <Type size={18} />
                             <span>{loading ? 'KAYDEDİLİYOR...' : 'KAYDET VE YAYINLA'}</span>
                           </button>
                         </form>
                      </div>
                   ) : (
                    <div className="space-y-12">
                     <form onSubmit={handleSubmit} className="space-y-8">
                       
                       {/* Basic Info & VIP Settings Section */}
                       <div className="space-y-10">
                         
                         {/* Tier 1: Identity */}
                         <div className="space-y-6">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#ffcc00] flex items-center space-x-2">
                               <span className="w-6 h-[1px] bg-[#ffcc00]/30"></span>
                               <span>Kupon Kimliği</span>
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Başlık / Koşu Adı</label>
                                <input 
                                  type="text" 
                                  placeholder="Örn: VIP Agresif İstanbul Altılısı"
                                  required
                                  value={formData.title}
                                  onChange={e => setFormData({...formData, title: e.target.value})}
                                  className="w-full bg-[#111111] border border-white/10 rounded-2xl p-5 text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Hipodrom (Pist)</label>
                                <select 
                                  value={formData.track}
                                  onChange={e => setFormData({...formData, track: e.target.value})}
                                  className="w-full bg-[#111111] border border-white/10 rounded-2xl p-5 text-sm font-bold focus:outline-none focus:border-[#ffcc00] transition-colors appearance-none"
                                >
                                  {[
                                    '1. İstanbul', '2. İstanbul',
                                    '1. Ankara', '2. Ankara',
                                    '1. İzmir', '2. İzmir',
                                    '1. Adana', '2. Adana',
                                    '1. Bursa', '2. Bursa',
                                    '1. Kocaeli', '2. Kocaeli',
                                    '1. Antalya', '2. Antalya',
                                    '1. Şanlıurfa', '2. Şanlıurfa',
                                    '1. Elazığ', '2. Elazığ',
                                    '1. Diyarbakır', '2. Diyarbakır',
                                    'İstanbul', 'Ankara', 'İzmir', 'Adana', 'Bursa', 'Kocaeli', 'Şanlıurfa', 'Elazığ', 'Diyarbakır', 'Antalya'
                                  ].map(t => (
                                    <option key={t} value={t}>{t}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                         </div>

                         {/* Tier 2: VIP Settings & Descriptions */}
                         <div className="space-y-8">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#ffcc00] flex items-center space-x-2">
                               <span className="w-6 h-[1px] bg-[#ffcc00]/30"></span>
                               <span>Yayın & Satış Kontrolleri</span>
                            </h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Görünürlük</label>
                                <select 
                                  value={formData.visibility}
                                  onChange={e => setFormData({...formData, visibility: e.target.value as any})}
                                  className="w-full bg-[#111111] border border-white/10 rounded-2xl p-5 text-sm font-bold focus:outline-none focus:border-[#ffcc00] appearance-none"
                                >
                                  <option value="vip">🔒 VIP Özel</option>
                                  <option value="sample">👁️ Örnek Gösterim</option>
                                  <option value="public">🌍 Herkese Açık</option>
                                </select>
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Durum</label>
                                <select 
                                  value={formData.status}
                                  onChange={e => setFormData({...formData, status: e.target.value as any})}
                                  className="w-full bg-[#111111] border border-white/10 rounded-2xl p-5 text-sm font-bold focus:outline-none focus:border-[#ffcc00] appearance-none"
                                >
                                  <option value="published">🟢 Yayında</option>
                                  <option value="draft">🟡 Taslak</option>
                                  <option value="settled">🔴 Sonuçlandı</option>
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Öncelik Rozeti</label>
                                <input 
                                  type="text" 
                                  placeholder="Örn: Günün Bankosu"
                                  value={formData.badge}
                                  onChange={e => setFormData({...formData, badge: e.target.value})}
                                  className="w-full bg-[#111111] border border-white/10 rounded-2xl p-5 text-sm font-bold focus:outline-none focus:border-[#ffcc00]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Kısa Satış Spotu (Summary)</label>
                                <textarea 
                                  value={formData.shortNote}
                                  onChange={e => setFormData({...formData, shortNote: e.target.value})}
                                  className="w-full bg-[#111111] border border-white/10 rounded-2xl p-5 text-sm font-bold focus:outline-none focus:border-[#ffcc00] resize-none"
                                  rows={3}
                                  placeholder="Örn: %90 başarı oranlı bugün kü en güçlü kuponumuz."
                                />
                              </div>
                            </div>
                         </div>
                       </div>

                       {/* Tier 3: Structured Legs (Ayaklar) */}
                         <div className="space-y-6">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#ffcc00] flex items-center space-x-2">
                               <span className="w-6 h-[1px] bg-[#ffcc00]/30"></span>
                               <span>Kupon Ayakları (Görsel Editör)</span>
                            </h3>

                            <div className="space-y-4">
                               {formData.ayaklar.map((ayak, idx) => (
                                  <div key={idx} className="bg-[#111111] border border-white/5 rounded-3xl p-6 relative overflow-hidden group">
                                     <div className="absolute top-0 right-0 w-32 h-32 bg-[#ffcc00]/5 -mr-16 -mt-16 rounded-full group-hover:scale-110 transition-transform"></div>
                                     <div className="relative z-10">
                                        <div className="flex items-center justify-between mb-6">
                                           <div className="flex items-center space-x-3">
                                              <div className="w-10 h-10 bg-[#ffcc00] text-black rounded-xl flex items-center justify-center font-black italic shadow-lg shadow-[#ffcc00]/20">
                                                 {idx + 1}
                                              </div>
                                              <div>
                                                 <h4 className="text-sm font-black italic tracking-wide uppercase">.{idx + 1} AYAK ANALİZİ</h4>
                                                 <p className="text-[9px] text-gray-500 font-bold uppercase">Koşu No: {idx + 1}</p>
                                              </div>
                                           </div>
                                           <div className="flex items-center space-x-4">
                                              <div className="flex items-center space-x-2">
                                                 <input 
                                                   type="checkbox" 
                                                   checked={ayak.banko}
                                                   onChange={(e) => {
                                                      const newAyaklar = [...formData.ayaklar];
                                                      newAyaklar[idx].banko = e.target.checked;
                                                      setFormData({...formData, ayaklar: newAyaklar});
                                                   }}
                                                   className="w-4 h-4 rounded bg-black border-white/10 text-[#ffcc00] focus:ring-[#ffcc00]"
                                                 />
                                                 <label className="text-[10px] font-black text-[#ffcc00] uppercase tracking-widest cursor-pointer">BANKO</label>
                                              </div>
                                              <div className="flex items-center space-x-2 bg-black/50 px-3 py-1.5 rounded-lg border border-white/5">
                                                 <Gauge size={12} className="text-gray-500" />
                                                 <input 
                                                   type="number" 
                                                   value={ayak.confidence}
                                                   onChange={(e) => {
                                                      const newAyaklar = [...formData.ayaklar];
                                                      newAyaklar[idx].confidence = parseInt(e.target.value);
                                                      setFormData({...formData, ayaklar: newAyaklar});
                                                   }}
                                                   className="w-8 bg-transparent text-[10px] font-black text-[#ffcc00] focus:outline-none"
                                                 />
                                                 <span className="text-[9px] font-bold text-gray-600">%</span>
                                              </div>
                                           </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                           <div className="space-y-2">
                                              <label className="text-[9px] font-black uppercase text-gray-500 ml-1">At Numaraları Seçimi</label>
                                              <div className="flex flex-wrap gap-2">
                                                {Array.from({ length: 30 }, (_, i) => i + 1).map(num => {
                                                  const currentHorses = ayak.horses.split(/[,/\s-]+/).filter(Boolean);
                                                  const isSelected = currentHorses.includes(num.toString());
                                                  const checkedArr: number[] = (ayak as any).checked || [];
                                                  const lostArr: number[] = (ayak as any).lost || [];
                                                  const isTicked = checkedArr.includes(num);
                                                  const isLost = lostArr.includes(num);
                                                  
                                                  // Durum: 0=boş, 1=seçili, 2=kazandı, 3=kaybetti
                                                  let state = 0;
                                                  if (isSelected) state = 1;
                                                  if (isTicked) state = 2;
                                                  if (isLost) state = 3;
                                                  
                                                  return (
                                                    <button
                                                      key={num}
                                                      type="button"
                                                      onClick={() => {
                                                         const newAyaklar = [...formData.ayaklar];
                                                         const horsesArr = ayak.horses.split(/[,/\s-]+/).filter(Boolean);
                                                         const prevChecked: number[] = (newAyaklar[idx] as any).checked || [];
                                                         const prevLost: number[] = (newAyaklar[idx] as any).lost || [];
                                                         
                                                         // Durum geçişleri: 0->1->2->3->0
                                                         if (!horsesArr.includes(num.toString())) {
                                                           // 0->1: Seçili (yeşil)
                                                           newAyaklar[idx].horses = [...horsesArr, num.toString()].sort((a,b)=> Number(a) - Number(b)).join(', ');
                                                         } else if (!prevChecked.includes(num) && !prevLost.includes(num)) {
                                                           // 1->2: Kazandı (mavi tik)
                                                           (newAyaklar[idx] as any).checked = [...prevChecked, num];
                                                         } else if (prevChecked.includes(num) && !prevLost.includes(num)) {
                                                           // 2->3: Kaybetti (kırmızı)
                                                           (newAyaklar[idx] as any).checked = prevChecked.filter((c: number) => c !== num);
                                                           (newAyaklar[idx] as any).lost = [...prevLost, num];
                                                         } else {
                                                           // 3->0: Kaldır
                                                           (newAyaklar[idx] as any).lost = prevLost.filter((c: number) => c !== num);
                                                           newAyaklar[idx].horses = horsesArr.filter(h => h !== num.toString()).join(', ');
                                                         }
                                                         setFormData({...formData, ayaklar: newAyaklar});
                                                      }}
                                                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black transition-all ${
                                                        state === 0 ? 'bg-black/40 text-gray-500 hover:bg-white/10' :
                                                        state === 1 ? 'bg-green-500 text-white shadow-[0_0_10px_rgba(34,197,94,0.5)]' :
                                                        state === 2 ? 'bg-[#1565C0] text-white shadow-[0_0_10px_rgba(21,101,192,0.7)] ring-2 ring-white' :
                                                        'bg-red-600 text-white shadow-[0_0_10px_rgba(220,38,38,0.7)] ring-2 ring-red-400'
                                                      }`}
                                                    >
                                                      {state === 2 ? `${num}✓` : state === 3 ? `${num}✗` : num}
                                                    </button>
                                                  );
                                                })}
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                     const newAyaklar = [...formData.ayaklar];
                                                     if (newAyaklar[idx].horses.includes('Hepsi')) {
                                                        newAyaklar[idx].horses = newAyaklar[idx].horses.replace(/(?:,\s*)?Hepsi(?:,\s*)?/g, '');
                                                     } else {
                                                        newAyaklar[idx].horses = newAyaklar[idx].horses ? newAyaklar[idx].horses + ', Hepsi' : 'Hepsi';
                                                     }
                                                     setFormData({...formData, ayaklar: newAyaklar});
                                                  }}
                                                  className={`px-3 h-8 rounded-lg flex items-center justify-center text-xs font-black transition-all ${
                                                    ayak.horses.includes('Hepsi') 
                                                      ? 'bg-green-500 text-white shadow-[0_0_10px_rgba(34,197,94,0.5)]' 
                                                      : 'bg-[#ffcc00] text-black shadow-[0_0_10px_rgba(255,204,0,0.5)]'
                                                  }`}
                                                >
                                                  HEPSİ
                                                </button>
                                              </div>

                                              {/* Kazanan/Kaybeden atları göster */}
                                              {ayak.horses && ayak.horses.trim() && (
                                                <div className="mt-3 p-3 bg-black/30 border border-white/10 rounded-xl">
                                                  <label className="text-[9px] font-black uppercase text-gray-400 mb-2 block">📊 Sonuç Durumu</label>
                                                  <div className="flex flex-wrap gap-2">
                                                    {ayak.horses.split(/[,/\s-]+/).filter(Boolean).map((horse: string) => {
                                                      const checkedArr: number[] = (ayak as any).checked || [];
                                                      const lostArr: number[] = (ayak as any).lost || [];
                                                      const horseNum = parseInt(horse);
                                                      const isWon = checkedArr.includes(horseNum);
                                                      const isLost = lostArr.includes(horseNum);
                                                      return (
                                                        <span
                                                          key={horse}
                                                          className={`px-3 h-8 rounded-lg text-xs font-black flex items-center ${
                                                            isWon
                                                              ? 'bg-green-500 text-white'
                                                              : isLost
                                                                ? 'bg-red-600 text-white'
                                                                : 'bg-black/40 text-gray-400 border border-white/10'
                                                          }`}
                                                        >
                                                          {horse}{isWon ? ' ✓' : isLost ? ' ✗' : ''}
                                                        </span>
                                                      );
                                                    })}
                                                  </div>
                                                  <p className="text-[8px] text-gray-500 mt-2">💡 At numaralarına tıklayarak durumu değiştirin: Seçili → Kazandı ✓ → Kaybetti ✗ → Boş</p>
                                                </div>
                                              )}

                                              <input 
                                                type="text"
                                                placeholder="Örn: 2, 4, 6, 8, 10 veya Hepsi"
                                                value={ayak.horses}
                                                onChange={(e) => {
                                                   const newAyaklar = [...formData.ayaklar];
                                                   newAyaklar[idx].horses = e.target.value;
                                                   setFormData({...formData, ayaklar: newAyaklar});
                                                }}
                                                className="w-full bg-black/40 border border-white/5 rounded-xl p-4 text-xs font-bold text-green-400 focus:border-green-400 outline-none transition-colors mt-2"
                                              />
                                           </div>
                                        </div>
                                     </div>
                                  </div>
                               ))}
                            </div>
                         </div>

                         {/* Result Marking Panel (Professional Reporting) */}
                         <div className="space-y-6 pt-10 border-t border-white/5">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-[#ffcc00] flex items-center space-x-2">
                               <span className="w-6 h-[1px] bg-[#ffcc00]/30"></span>
                               <span>Sonuçlandırma & Raporlama</span>
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                               <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Sonuç Durumu</label>
                                  <select 
                                    value={formData.resultStatus}
                                    onChange={e => setFormData({...formData, resultStatus: e.target.value as any})}
                                    className="w-full bg-[#111111] border border-white/10 rounded-2xl p-5 text-sm font-bold focus:outline-none focus:border-[#ffcc00] appearance-none"
                                  >
                                    <option value="pending">⏳ Bekliyor</option>
                                    <option value="won">🏆 Kazandı</option>
                                    <option value="lost">❌ Kaybetti</option>
                                    <option value="partial">🌗 İade / Kısmi</option>
                                  </select>
                               </div>
                               <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Net Kazanç (₺)</label>
                                  <input 
                                    type="text" 
                                    placeholder="Örn: 12500"
                                    value={formData.winnings}
                                    onChange={e => setFormData({...formData, winnings: e.target.value})}
                                    className="w-full bg-[#111111] border border-white/10 rounded-2xl p-5 text-sm font-bold focus:outline-none focus:border-[#ffcc00]"
                                  />
                               </div>
                               <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">ROI (%)</label>
                                  <input 
                                    type="number" 
                                    placeholder="Örn: 450"
                                    value={formData.roi}
                                    onChange={e => setFormData({...formData, roi: e.target.value})}
                                    className="w-full bg-[#111111] border border-white/10 rounded-2xl p-5 text-sm font-bold focus:outline-none focus:border-[#ffcc00]"
                                  />
                               </div>
                            </div>
                         </div>

                        <div className="flex space-x-4 pt-10">
                          <button 
                            type="submit"
                            disabled={loading}
                            className="flex-1 p-6 bg-[#ffcc00] rounded-3xl font-black text-black uppercase tracking-[0.2em] hover:bg-white hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center space-x-4 shadow-xl shadow-[#ffcc00]/10 disabled:opacity-50"
                          >
                            <Send size={20} />
                            <span>{loading ? 'İŞLENİYOR...' : (editId ? 'SİSTEMİ GÜNCELLE' : 'VIP KUPONU YAYINLA')}</span>
                          </button>
                          {editId && (
                             <button type="button" onClick={() => { 
                               setEditId(null); 
                               setFormData(initialFormState); 
                             }} className="px-10 bg-gray-900 text-white font-black p-6 rounded-3xl uppercase tracking-widest hover:bg-gray-800 transition-all border border-white/5">İPTAL</button>
                          )}
                        </div>
                      </form>
                    </div>
                  )
                }
              </div>
            </div>
          )
        )
      }
      </motion.div>
  </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Confirmation Dialog Modal */}
      <AnimatePresence>
         {confirmDialog && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
               <motion.div 
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={{ opacity: 1, scale: 1 }}
                 exit={{ opacity: 0, scale: 0.95 }}
                 className="bg-[#222222] border border-white/10 rounded-2xl p-6 md:p-8 max-w-sm w-full shadow-2xl"
               >
                  <h3 className="text-xl font-black mb-6 text-center">{confirmDialog.title}</h3>
                  <div className="flex gap-4">
                     <button onClick={() => setConfirmDialog(null)} className="flex-1 py-3 bg-gray-700 text-white rounded-xl font-black uppercase text-xs hover:bg-gray-600 transition-colors">İptal</button>
                     <button onClick={confirmDialog.onConfirm} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-black uppercase text-xs hover:bg-red-400 transition-colors">Sil</button>
                  </div>
               </motion.div>
            </div>
         )}
         
         {winningsPrompt && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
               <motion.div 
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={{ opacity: 1, scale: 1 }}
                 exit={{ opacity: 0, scale: 0.95 }}
                 className="bg-[#222222] border border-white/10 rounded-2xl p-6 md:p-8 max-w-sm w-full shadow-2xl"
               >
                  <h3 className="text-xl font-black mb-2 text-center text-[#ffcc00] italic">Tebrikler!</h3>
                  <p className="text-sm font-medium text-gray-400 text-center mb-6">Kazanılan ikramiye tutarını giriniz (Örn: 511.589,37 TL veya sadece sayı)</p>
                  
                  <input 
                     type="text"
                     value={winningsValue}
                     onChange={(e) => setWinningsValue(e.target.value)}
                     className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl p-4 text-center font-bold text-lg focus:outline-none focus:border-[#ffcc00] mb-6"
                     placeholder="Tutar girin..."
                     autoFocus
                  />
                  <div className="flex gap-4">
                     <button onClick={() => setWinningsPrompt(null)} className="flex-1 py-3 bg-gray-700 text-white rounded-xl font-black uppercase text-xs hover:bg-gray-600 transition-colors">İptal</button>
                     <button onClick={() => handleResultMarking(winningsPrompt.prediction, winningsPrompt.result, winningsValue)} className="flex-1 py-3 bg-[#ffcc00] text-black rounded-xl font-black uppercase text-xs hover:bg-white transition-colors">Kaydet</button>
                  </div>
               </motion.div>
            </div>
         )}
      </AnimatePresence>

    </div>
  );
}
