'use client';
// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

// Import required modules
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import { useEffect, useState } from 'react';

type Partner = {
  id: string;
  name: string;
  logoUrl: string;
  website?: string;
};

export default function ParnerSwiper() {
  const [partners, setPartners] = useState<Partner[]>([]);

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        const res = await fetch('/api/partners');
        if (res.ok) {
          const data = await res.json();
          setPartners(data);
        } else {
          // Fallback to default partners if API fails
          const defaultPartners = [
            { id: '1', name: 'Microsoft', logoUrl: '/images/partners/parner-1.png', website: 'https://microsoft.com' },
            { id: '2', name: 'Google', logoUrl: '/images/partners/partner-2.png', website: 'https://google.com' },
            { id: '3', name: 'IBM', logoUrl: '/images/partners/parner-3.png', website: 'https://ibm.com' },
            { id: '4', name: 'Amazon', logoUrl: '/images/partners/partner-2.png', website: 'https://amazon.com' },
            { id: '5', name: 'Meta', logoUrl: '/images/partners/parner-3.png', website: 'https://meta.com' },
          ];
          setPartners(defaultPartners);
        }
      } catch (error) {
        console.error('Error fetching partners:', error);
        // Fallback to default partners
        const defaultPartners = [
          { id: '1', name: 'Microsoft', logoUrl: '/images/partners/parner-1.png', website: 'https://microsoft.com' },
          { id: '2', name: 'Google', logoUrl: '/images/partners/partner-2.png', website: 'https://google.com' },
          { id: '3', name: 'IBM', logoUrl: '/images/partners/parner-3.png', website: 'https://ibm.com' },
          { id: '4', name: 'Amazon', logoUrl: '/images/partners/partner-2.png', website: 'https://amazon.com' },
          { id: '5', name: 'Meta', logoUrl: '/images/partners/parner-3.png', website: 'https://meta.com' },
        ];
        setPartners(defaultPartners);
      }
    };

    fetchPartners();
  }, []);

  return (
    <Swiper 
      className="mySwiper w-full flex items-center"
      modules={[Autoplay]}
      spaceBetween={5}
      slidesPerView={1}
      autoplay={{ delay: 3000 }}
      loop={true}
      breakpoints={{
        320: { slidesPerView: 3, spaceBetween: 10 },
        640: { slidesPerView: 3, spaceBetween: 15 },
        1024: { slidesPerView: 5, spaceBetween: 10 },
      }}    
    >
      {partners.map((partner) => (
        <SwiperSlide key={partner.id} className="flex items-center justify-center">
          <img 
            src={partner.logoUrl} 
            className="partner-img" 
            alt={partner.name}
            title={partner.name}
          />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}