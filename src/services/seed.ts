import { collection, getDocs, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';

export const seedDatabase = async () => {
  // Only seed if user is admin
  const isAdmin = auth.currentUser?.email === 'dudrhkd7136@gmail.com';
  if (!isAdmin) return;

  const productsSnap = await getDocs(collection(db, 'products'));
  if (productsSnap.empty) {
    const products = [
      {
        name: 'TVASkr Phantom X1',
        description: '혁신적인 에어 메쉬 소재와 카본 플레이트가 결합된 최상위 퍼포먼스 러닝슈즈입니다. 가벼운 무게와 폭발적인 반발력을 경험하세요.',
        price: 249000,
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=1000',
        category: 'SNEAKERS',
        isLinkEnabled: false,
        linkUrl: '',
      },
      {
        name: 'Urban Nomad Boot',
        description: '도시의 거친 환경에서도 스타일을 잃지 않는 프리미엄 가죽 부츠입니다. 방수 기능과 미끄럼 방지 아웃솔이 적용되었습니다.',
        price: 319000,
        imageUrl: 'https://images.unsplash.com/photo-1520639889313-7272a74b1c73?auto=format&fit=crop&q=80&w=1000',
        category: 'BOOTS',
        isLinkEnabled: false,
        linkUrl: '',
      },
      {
        name: 'Ethereal Slide',
        description: '구름 위를 걷는 듯한 부드러운 쿠셔닝의 리커버리 샌들입니다. 미니멀한 디자인으로 실내외 어디서든 완벽한 조화를 이룹니다.',
        price: 89000,
        imageUrl: 'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&q=80&w=1000',
        category: 'SANDALS',
        isLinkEnabled: false,
        linkUrl: '',
      }
    ];

    for (const product of products) {
      await addDoc(collection(db, 'products'), {
        ...product,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  const postsSnap = await getDocs(collection(db, 'posts'));
  if (postsSnap.empty) {
    const posts = [
      {
        title: 'TVASkr: 기술과 예술의 경계를 허물다',
        content: '우리는 신발이 단순한 도구가 아닌, 예술 작품이자 기술의 집약체라고 믿습니다. TVASkr의 탄생 배경과 우리가 추구하는 가치에 대해 이야기합니다.',
        imageUrl: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&q=80&w=1000',
        category: 'STORY',
      },
      {
        title: '2026 Spring/Summer 컬렉션 런칭 안내',
        content: '새로운 계절을 맞이하여 TVASkr의 SS26 컬렉션이 공개되었습니다. 더욱 진보된 소재와 과감한 컬러웨이를 지금 바로 확인해보세요.',
        imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=1000',
        category: 'NOTICE',
      }
    ];

    for (const post of posts) {
      await addDoc(collection(db, 'posts'), {
        ...post,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  const featuresSnap = await getDocs(collection(db, 'features'));
  if (featuresSnap.empty) {
    const features = [
      {
        title: 'INNOVATION',
        description: '최첨단 소재와 인체공학적 설계를 통해 최상의 착화감을 제공합니다.',
        iconName: 'Zap',
        order: 0,
      },
      {
        title: 'DURABILITY',
        description: '시간이 흘러도 변치 않는 견고함으로 당신의 일상을 든든하게 지켜줍니다.',
        iconName: 'Shield',
        order: 1,
      },
      {
        title: 'PREMIUM',
        description: '엄선된 최고급 가죽과 장인 정신이 깃든 디테일로 완성되었습니다.',
        iconName: 'Star',
        order: 2,
      }
    ];

    for (const feature of features) {
      await addDoc(collection(db, 'features'), feature);
    }
  }
};
