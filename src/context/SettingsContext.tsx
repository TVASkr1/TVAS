import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc, getDocFromServer } from 'firebase/firestore';
import { db, auth } from '../firebase';

interface SiteSettings {
  themeColor: string;
  accentColor: string;
  mainFont: string;
  seoTitle: string;
  seoDescription: string;
  instagramUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  naverStoreUrl: string;
  coupangStoreUrl: string;
  // Home Page
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  heroImageUrl: string;
  aboutTitle: string;
  aboutContent: string;
  aboutImageUrl: string;
  // Contact & Footer
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  companyName: string;
  copyright: string;
}

const defaultSettings: SiteSettings = {
  themeColor: '#000000',
  accentColor: '#007BFF',
  mainFont: 'Inter, sans-serif',
  seoTitle: 'TVASkr Official Store',
  seoDescription: '현대적이고 고급스러운 신발 브랜드 TVASkr의 공식 웹사이트입니다.',
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  twitterUrl: 'https://twitter.com',
  naverStoreUrl: 'https://smartstore.naver.com/tvas_shoes',
  coupangStoreUrl: 'https://shop.coupang.com/steponup/420587?platform=p&source=brandstore_sdp_atf&pid=8946097237&viid=93146523630&ocid=22203079&checkBatchDelivery=true&brandId=0',
  heroTitle: 'TVASkr: THE FUTURE OF FOOTWEAR',
  heroSubtitle: '혁신적인 기술과 예술적 감각이 결합된 프리미엄 슈즈 컬렉션을 만나보세요.',
  heroCta: 'SHOP COLLECTION',
  heroImageUrl: 'https://picsum.photos/seed/shoes-hero/1920/1080?blur=2',
  aboutTitle: 'OUR PHILOSOPHY',
  aboutContent: '우리는 신발이 단순한 도구가 아닌, 예술 작품이자 기술의 집약체라고 믿습니다. TVASkr은 모든 걸음걸이에 영감을 주기 위해 존재합니다.',
  aboutImageUrl: 'https://picsum.photos/seed/brand-story/800/800',
  contactEmail: 'contact@tvaskr.com',
  contactPhone: '+82 2 1234 5678',
  contactAddress: '서울특별시 강남구 테헤란로 123, TVASkr 타워',
  companyName: 'TVASkr Co., Ltd.',
  copyright: '© 2026 TVASkr. ALL RIGHTS RESERVED.',
};

interface SettingsContextType {
  settings: SiteSettings;
  updateSettings: (newSettings: Partial<SiteSettings>) => Promise<void>;
  loading: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  // throw new Error(JSON.stringify(errInfo)); // Don't throw to avoid crashing the whole app, but log it
}

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Test connection
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    };
    testConnection();

    const docRef = doc(db, 'settings', 'global');
    const unsubscribe = onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        setSettings({ ...defaultSettings, ...snapshot.data() });
      } else {
        // Initialize settings if not exists AND user is admin
        // We check email directly as a fallback for initialization
        const isAdmin = auth.currentUser?.email === 'dudrhkd7136@gmail.com';
        if (isAdmin) {
          setDoc(docRef, defaultSettings).catch(err => handleFirestoreError(err, OperationType.WRITE, 'settings/global'));
        }
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/global');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateSettings = async (newSettings: Partial<SiteSettings>) => {
    const docRef = doc(db, 'settings', 'global');
    try {
      await setDoc(docRef, { ...settings, ...newSettings }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/global');
      throw error;
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
